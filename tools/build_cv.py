#!/usr/bin/env python3
"""Render docs/cv/cv.json into a LaTeX CV (same design as the original Overleaf file).

Usage: python3 tools/build_cv.py docs/cv/cv.json build/cv.tex

Inline markup accepted in every text field:
  **bold**   *italic*
"""
import json
import re
import sys

PREAMBLE = r"""\documentclass[a4paper]{article}
    \usepackage{fullpage}
    \usepackage{amsmath}
    \usepackage{amssymb}
    \usepackage{textcomp}
    \usepackage[utf8]{inputenc}
    \usepackage[T1]{fontenc}
    \textheight=10in
    \pagestyle{empty}
    \raggedright
    \usepackage[left=0.8in,right=0.8in,bottom=0.8in,top=0.8in]{geometry}

\def\bull{\vrule height 0.8ex width .7ex depth -.1ex }

% DEFINITIONS FOR RESUME %%%%%%%%%%%%%%%%%%%%%%%

\newcommand{\area} [2] {
    \vspace*{-9pt}
    \begin{verse}
        \textbf{#1}   #2
    \end{verse}
}

\newcommand{\lineunder} {
    \vspace*{-8pt} \\
    \hspace*{-18pt} \hrulefill \\
}

\newcommand{\header} [1] {
    {\hspace*{-18pt}\vspace*{6pt} \textsc{#1}}
    \vspace*{-6pt} \lineunder
}

\newcommand{\employer} [3] {
    { \textbf{#1} (#2)\\ \underline{\textbf{\emph{#3}}}\\  }
}

\newcommand{\contact} [3] {
    \vspace*{-10pt}
    \begin{center}
        {\Huge \scshape {#1}}\\
        #2 \\ #3
    \end{center}
    \vspace*{-8pt}
}

\newenvironment{achievements}{
    \begin{list}
        {$\bullet$}{\topsep 0pt \itemsep -2pt}}{\vspace*{4pt}
    \end{list}
}

\newcommand{\schoolwithcourses} [4] {
    \textbf{#1} #2 $\bullet$ #3\\
    #4 \\
    \vspace*{5pt}
}

\newcommand{\school} [4] {
    \textbf{#1} #2 $\bullet$ #3\\
    #4 \\
}
% END RESUME DEFINITIONS %%%%%%%%%%%%%%%%%%%%%%%
"""

_ESC = {
    "\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#",
    "_": r"\_", "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
}


def esc(text):
    return "".join(_ESC.get(c, c) for c in text)


_MARK = re.compile(r"\*\*(.+?)\*\*|\*(.+?)\*")


def tex(text):
    """Escape plain text and convert **bold** / *italic* markup."""
    text = str(text or "")
    out, pos = [], 0
    for m in _MARK.finditer(text):
        out.append(esc(text[pos:m.start()]))
        if m.group(1) is not None:
            out.append(r"\textbf{" + tex(m.group(1)) + "}")
        else:
            out.append(r"\textit{" + tex(m.group(2)) + "}")
        pos = m.end()
    out.append(esc(text[pos:]))
    return "".join(out)


def render_entries(sec):
    plain = sec.get("style") == "plain"
    out = []
    for it in sec.get("items", []):
        out.append(r"\textbf{%s} \hfill %s\\" % (tex(it.get("org")), tex(it.get("location"))))
        role = tex(it.get("role"))
        out.append((r"%s \hfill %s\\" if plain else r"\textit{%s} \hfill %s\\") % (role, tex(it.get("dates"))))
        bullets = [b for b in it.get("bullets", []) if str(b).strip()]
        if bullets:
            out.append(r"\vspace{-1mm}")
            out.append(r"\begin{itemize} \itemsep 1pt")
            out += [r"    \item " + tex(b) for b in bullets]
            out.append(r"\end{itemize}")
        elif plain:
            out.append(r"\vspace{2mm}")
    return out


def render_section(sec):
    out = []
    if sec.get("newpage"):
        out.append(r"\newpage")
        out.append("")
    out.append(r"\header{%s}" % tex(sec.get("title")))
    t = sec.get("type")
    if t == "text":
        out += [r"\vspace{1mm}", tex(sec.get("body")), r"\vspace{2mm}"]
    elif t == "entries":
        out.append(r"\vspace{1mm}")
        out += render_entries(sec)
    elif t == "table":
        out.append(r"\begin{tabular}{ l p{0.6\textwidth} }")
        out += [r"	%s & %s \\" % (tex(a), tex(b)) for a, b in sec.get("rows", [])]
        out.append(r"\end{tabular}")
        out.append(r"\vspace{2mm}")
    elif t == "paragraphs":
        for p in sec.get("items", []):
            out += ["", tex(p), r"\vspace*{2mm}"]
    elif t == "projects":
        for it in sec.get("items", []):
            line = r"{\textbf{%s}} {\sl %s}" % (tex(it.get("name")), tex(it.get("tech")))
            if it.get("url"):
                line += r" \hfill " + tex(it["url"])
            out += [line + r"\\", tex(it.get("desc")) + r"\\", r"\vspace*{2mm}", ""]
    elif t == "awards":
        for it in sec.get("items", []):
            out.append(r"\textbf{%s} \hfill %s\\" % (tex(it.get("title")), tex(it.get("org"))))
            out.append(r"%s \hfill %s\\" % (tex(it.get("desc")), tex(it.get("date"))))
            out.append(r"\vspace*{2mm}")
    elif t == "certs":
        for it in sec.get("items", []):
            out += [r"\textbf{%s} \hfill %s\\" % (tex(it.get("org")), tex(it.get("date"))),
                    tex(it.get("name")) + r" \\", r"\vspace{2mm}", ""]
    elif t == "inline":
        parts = [r"\textbf{%s} (%s)" % (tex(i.get("name")), tex(i.get("level"))) for i in sec.get("items", [])]
        out += [" $\\cdot$\n".join(parts), r"\vspace{2mm}"]
    else:
        raise ValueError("unknown section type: %r" % t)
    out.append("")
    return out


def build(cv):
    lines = [PREAMBLE, r"\begin{document}", r"\vspace*{-40pt}", "", r"\vspace*{-10pt}", r"\begin{center}",
             r"	{\Huge \scshape {%s}}\\" % tex(cv.get("name")),
             "	" + r" $\cdot$ ".join(tex(c) for c in cv.get("contact", [])) + r"\\",
             r"\end{center}", ""]
    for sec in cv.get("sections", []):
        lines += render_section(sec)
    lines += [r"\end{document}", ""]
    return "\n".join(lines)


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    with open(src, encoding="utf-8") as f:
        cv = json.load(f)
    with open(dst, "w", encoding="utf-8") as f:
        f.write(build(cv))
