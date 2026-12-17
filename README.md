# Hi there, I'm Yeray Cordero 👋

[![Website](https://img.shields.io/badge/Website-yeray142.github.io%2Fyeray142-0b0d10?style=flat-square&logo=githubpages&logoColor=7ee0c3)](https://yeray142.github.io/yeray142/)
[![CV](https://img.shields.io/badge/CV-PDF-111?style=flat-square&logo=latex&logoColor=white)](https://yeray142.github.io/yeray142/cv/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-yeray142-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/yeray142/)
[![arXiv](https://img.shields.io/badge/arXiv-2512.12683-B31B1B?style=flat-square&logo=arxiv&logoColor=white)](https://arxiv.org/abs/2512.12683)
[![CVC](https://img.shields.io/badge/CVC-QML%20group-555?style=flat-square)](https://qml.cvc.uab.es/yeray-cordero/)

> Computer Vision engineer and Quantum Machine Learning researcher based in Odense, Denmark · IT Student Assistant at **SDU Robotics** (multi-agent LLM systems for lab automation) · MSc student in Quantum Computing at SDU · Incoming member of the **DDSA Young Academy Panel** (2027).

## About me

I'm a passionate learner and practitioner in the fields of **Machine Learning**, **Deep Learning**, **Quantum Computing** and **Robotic Lab Automation**. My curiosity and enthusiasm for these areas drive me to explore the cutting edge of technology and research.

### 💻 Work Experience

| Position | Organization | Dates | Highlights |
|---|---|---|---|
| **IT Student Assistant** | SDU Robotics, Odense | 02/2026 – Present | Laboratory automation — two projects, below |
| IT Student Assistant | QPurpose, Odense | 11/2025 – 01/2026 | 3D-CNN models for molecular docking; DL and QML benchmarking |
| IT Student Intern | NTT DATA Europe & Latam, Barcelona | 09/2023 – 06/2024 | Spring microservice; AI document-processing support; dashboard for AI-powered bank document analysis |

#### 🤖 SDU Robotics projects

- **Multi-agent LLM system for autonomous lab automation** (09/2026 – Present) — turns natural-language lab protocols (including Danish input) into robot execution. *Agent 1*, a LoRA-fine-tuned Danish foundation model (DFM-Mimir), compiles protocols into a validated action schema and is being extended to emit behaviour trees with retries and fallbacks. *Agent 2* maps actions to robot skills through a Model Context Protocol (MCP) server and runs them in NVIDIA Isaac Sim on a digital twin of a Dobot MG400 arm (pick-and-place, physics-tuned grasping, web interface for launching runs); it proposes fixes for failed steps, and off-plan actions require operator approval. A deep-learning vision module detects and localises labware (well plates, vials) for the real robot.
- **Backend for laboratory slide-processing automation** (02/2026 – 09/2026) — RESTful backend with FastAPI, SQLAlchemy and PostgreSQL; state machines for robotic workflow enforcement, QR-based sample tracking, role-based access control; Alembic migrations for a multi-stage slide-handling pipeline.

### 🔬 Research

From 2024 to 2026 I was part of the **Quantum Machine Learning group** at the **Computer Vision Center (CVC)**, working on hybrid classical–quantum architectures, implicit neural representations and 3D vision.

| Position | Institution | Dates | Research Area |
|---|---|---|---|
| Research Assistant | Computer Vision Center (CVC) | 11/2025 – 04/2026 | Quantum neural radiance fields (Q-NeRF), 3D reconstruction |
| Research Fellowship in Quantum Computing | Computer Vision Center (CVC) | 03/2024 – 11/2025 | Maria Capdevila Research Fellow: quantum RL, quantum sketch classification, quantum 3D vision |

### 🤝 Community

- **DDSA Young Academy Panel** (Danish Data Science Academy) — appointed member from January 2027.

### 📄 Publications

- **Quantum Implicit Neural Representations for 3D Scene Reconstruction and Novel View Synthesis** (2025)<br>
  **Y. Cordero**, P. García-Molina, F. Vilariño · [arXiv:2512.12683](https://arxiv.org/abs/2512.12683) · [code](https://github.com/yeray142/quantum-nerf)
- **Hybrid Classical-Quantum Architecture for Vectorised Image Classification of Hand-Written Sketches** (2024)<br>
  **Y. Cordero**, S. Biswas, F. Vilariño, M. Bilkis · [arXiv:2407.06416](https://arxiv.org/abs/2407.06416) · [code](https://github.com/yeray142/QDraw)

**Theses:** MSc — *Quantum Implicit Neural Representations for 3D Scene Reconstruction* (2025) · BSc — *Quantum Graph Neural Networks for the TSP* (UAB, 2024, [code](https://github.com/yeray142/QML-QGNN))

### 🎓 Education

| Degree | Institution | Location | Dates | Notes |
|---|---|---|---|---|
| Master's in Quantum Computing | SDU Southern Denmark University | Odense, Denmark | 08/2025 – 07/2027 | |
| Master's in Computer Vision | UAB, UPF, UPC, UB, UOC | Barcelona, Spain | 09/2024 – 09/2025 | 8.9/10 · 3rd best average grade · thesis with honours |
| Bachelor's in Computer Engineering | UAB Universitat Autònoma de Barcelona | Barcelona, Spain | 09/2020 – 06/2024 | 8.69/10 · thesis Matrícula d'Honor |
| BE in Artificial Intelligence (exchange) | CAU Chung-Ang University (중앙대학교) | Seoul, Korea | 09/2022 – 07/2023 | 8.5/10 |

### 🏆 Honors & Certifications

- 3rd Best Average Grade, MSc in Computer Vision — UAB (2025)
- Honours on Master's Thesis — UAB (2025)
- 1st Place, Datathon UAB 2024 — Space Optimisation Challenge (2024)
- Maria Capdevila Research Fellowship — Computer Vision Center (2024)
- Matrícula d'Honor, Bachelor's Thesis — UAB (2024)
- Certifications: Machine Learning with Python (IBM), Data Engineering with Rust and Rust Fundamentals (Duke University), First Certificate in English (Cambridge)

### 🎯 Projects

| Project | Description | Stack |
|---|---|---|
| [**Hanai**](https://github.com/yeray142/hanai) | Python library of quantum-enhanced neural network layers and architectures for computer vision | PyTorch · PennyLane |
| [**Quantum NeRF**](https://github.com/yeray142/quantum-nerf) | Hybrid quantum–classical NeRF for 3D reconstruction and novel view synthesis (MSc thesis) | PyTorch · QML |
| [**MQS Molecule Generation**](https://github.com/yeray142/mqs-molecule-generation) | In-company project with Molecular Quantum Solutions ApS and SDU | Python |

#### 1. EYMO - Compact Robot with Voice Assistant
**Description:**
Eymo is a compact robotic companion blending machine learning and generative AI to create personalized and interactive experiences. It learns from its interactions, offering customized conversations, entertainment, and learning opportunities. Eymo is the perfect blend of technology and companionship, making every moment more engaging and enjoyable.

**Features:**
- **Voice Assistant**: Eymo includes a voice assistant that leverages cloud technology for advanced speech recognition. This enables Eymo to understand and respond to a wide range of voice commands, making interactions smooth and intuitive.
- **Mobile Control**: Eymo can be controlled via dedicated mobile applications available for both Android and iOS. These apps provide a user-friendly interface to manage Eymo's functions, send commands, and receive updates, ensuring you stay connected with your robotic companion at all times.
- **Obstacle Detection and Avoidance**: Eymo is equipped with sensors that detect obstacles and prevent it from colliding with objects or falling off edges, such as tables. This feature ensures Eymo navigates safely and reliably in various environments.

**Repository:** [EYMO - Compact Robot](https://github.com/xavi-burgos99/eymo)

---

#### 2. QDraw - Google's Quick Draw reimagination using quantum computing

**Description:**
QDraw leverages the power of quantum computing through the Qiskit framework, in conjunction with the robust machine learning capabilities of PyTorch, to provide an advanced sketch recognition system. This project aims to push the boundaries of what's possible in the realm of digital sketch analysis by harnessing the parallel processing and unique problem-solving capabilities of quantum algorithms.

**Features:**
- **Software:** Qiskit for quantum computing, PyTorch for machine learning.
- **Capabilities:** Advanced sketch recognition, quantum-enhanced processing, and efficient digital sketch analysis.

**Repository:** [QDraw - Sketch Recognition](https://github.com/yeray142/QDraw)

---

#### 3. QML-QGNN - Quantum Computing for TSP

**Description:**
QML-QGNN focuses on exploring Quantum Computing solutions to the Travelling Salesperson Problem (TSP). The primary objective is to learn and research Quantum Computing concepts, using the TSP as a practical application. A key component of the project is the development of a Reinforcement Learning model utilizing Equivariant Quantum Circuits.

**Features:**
- **Software:** Qiskit for quantum computing, custom algorithms for TSP.
- **Capabilities:** Exploration of quantum algorithms, reinforcement learning with Equivariant Quantum Circuits, and practical applications for TSP.

**Repository:** [QML-QGNN - Quantum TSP](https://github.com/yeray142/QML-QGNN)

---

#### 4. Hack_FGC - Inclusive Train Ticketing Application

**Description:**
Hack_FGC is an application developed to address the challenge presented by Ferrocarrils de la Generalitat de Catalunya at UAB The Hack 2024. The challenge focuses on enhancing inclusivity for vulnerable individuals in public transportation, specifically through improvements to the train ticket vending machines.

**Features:**
- **Functionality:** Enhanced user interface for accessibility and features for seamless ticket purchasing.
- **Objective:** Improve accessibility and user experience for vulnerable populations in public transport.

**Repository:** [Hack_FGC - Inclusive Ticketing](https://github.com/GabrielJuan349/Hack_FGC)

### 🛠️ Skills

| Classification    | Tools/Technologies                                                                                                                                                     |
|-------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Languages | ![Python](https://img.shields.io/badge/PyThon-3670A0.svg?style=for-the-badge&logo=Python&logoColor=ffdd54) ![Rust](https://img.shields.io/badge/rust-%23000000.svg?style=for-the-badge&logo=rust&logoColor=white) ![C++](https://img.shields.io/badge/c++-%2300599C.svg?style=for-the-badge&logo=c%2B%2B&logoColor=white) ![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=for-the-badge&logo=openjdk&logoColor=white)  ![Lua](https://img.shields.io/badge/lua-%232C2D72.svg?style=for-the-badge&logo=lua&logoColor=white) ![LaTeX](https://img.shields.io/badge/latex-%23008080.svg?style=for-the-badge&logo=latex&logoColor=white) ![Markdown](https://img.shields.io/badge/markdown-%23000000.svg?style=for-the-badge&logo=markdown&logoColor=white) |
| Quantum Computing | ![Qiskit](https://img.shields.io/badge/Qiskit-%236929C4.svg?style=for-the-badge&logo=Qiskit&logoColor=white) ![PennyLane](https://img.shields.io/badge/PennyLane-%23000000.svg?style=for-the-badge&logoColor=white)                                                                                       |
| ML/DL             | ![PyTorch](https://img.shields.io/badge/PyTorch-%23EE4C2C.svg?style=for-the-badge&logo=PyTorch&logoColor=white) ![Pandas](https://img.shields.io/badge/pandas-%23150458.svg?style=for-the-badge&logo=pandas&logoColor=white) ![NumPy](https://img.shields.io/badge/numpy-%23013243.svg?style=for-the-badge&logo=numpy&logoColor=white) ![TensorFlow](https://img.shields.io/badge/TensorFlow-%23FF6F00.svg?style=for-the-badge&logo=TensorFlow&logoColor=white) ![scikit-learn](https://img.shields.io/badge/scikit--learn-%23F7931E.svg?style=for-the-badge&logo=scikit-learn&logoColor=white) ![Matplotlib](https://img.shields.io/badge/Matplotlib-%23ffffff.svg?style=for-the-badge&logo=Matplotlib&logoColor=black) |
| Frameworks/Libraries | ![OpenCV](https://img.shields.io/badge/opencv-%23white.svg?style=for-the-badge&logo=opencv&logoColor=white) ![Spring](https://img.shields.io/badge/spring-%236DB33F.svg?style=for-the-badge&logo=spring&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi) ![NVIDIA Isaac Sim](https://img.shields.io/badge/Isaac%20Sim-76B900?style=for-the-badge&logo=nvidia&logoColor=white) ![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-D71F00?style=for-the-badge&logo=sqlalchemy&logoColor=white) |
| IDEs/Platforms | ![Jupyter Notebook](https://img.shields.io/badge/jupyter-%23FA0F00.svg?style=for-the-badge&logo=jupyter&logoColor=white) ![PyCharm](https://img.shields.io/badge/pycharm-143?style=for-the-badge&logo=pycharm&logoColor=black&color=black&labelColor=green) ![IntelliJ IDEA](https://img.shields.io/badge/IntelliJIDEA-000000.svg?style=for-the-badge&logo=intellij-idea&logoColor=white) ![Visual Studio Code](https://img.shields.io/badge/Visual%20Studio%20Code-0078d7.svg?style=for-the-badge&logo=visual-studio-code&logoColor=white) ![Notepad++](https://img.shields.io/badge/Notepad++-90E59A.svg?style=for-the-badge&logo=notepad%2b%2b&logoColor=black) |
| Databases | ![MySQL](https://img.shields.io/badge/mysql-4479A1.svg?style=for-the-badge&logo=mysql&logoColor=white) ![Postgres](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white) |
| Design | ![Adobe Photoshop](https://img.shields.io/badge/adobe%20photoshop-%2331A8FF.svg?style=for-the-badge&logo=adobe%20photoshop&logoColor=white) ![Canva](https://img.shields.io/badge/Canva-%2300C4CC.svg?style=for-the-badge&logo=Canva&logoColor=white) |
| Others | ![Git](https://img.shields.io/badge/git-%23F05033.svg?style=for-the-badge&logo=git&logoColor=white) |

### 💜 Interests

- 🤖 **Artificial Intelligence**: Exploring the realms of AI to develop solutions that can think, learn, and adapt.
- 🚀 **Deep Learning**: Leveraging neural networks to uncover patterns and insights from vast amounts of data.
- 🌌 **Quantum Computing**: Venturing into the quantum realm to unlock computational capabilities beyond classical limits.
- 🛠️ **Tech for Good**: Applying technology to solve real-world problems and make a positive impact on society.
- 🕹️ **Gaming**: I love playing videogames in my free time.

### 📧 Let's Connect!

I'm always open to discussing new ideas, projects, or collaborations. Let's harness the power of technology to make a difference!

- [Website](https://yeray142.github.io/yeray142/)
- [LinkedIn](https://www.linkedin.com/in/yeray142/)
- [Email](mailto:yeray142@pm.me)

Thank you for visiting my profile. Let's innovate for a better tomorrow!
