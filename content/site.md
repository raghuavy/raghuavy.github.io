<!--
==============================================================================
  This one file fills the Work, Research, and About pages.
  Edit it, push it, done. Nothing else needs touching.

  HOW IT WORKS

  #  starts a section (one block on a page)
  ## starts an entry inside that section
  key: value  sets a field, always lowercase key, no spaces in the key
  -  starts a bullet
  anything else is body prose

  SECTION FIELDS

  page:     work | research | about   which page this block appears on
  layout:   cards | log | list | panels | rows
  eyebrow:  small label above the heading
  heading:  the big heading
  accent:   silicon | research | people   colours the eyebrow
  alt:      yes    gives the block the darker background
  tight:    yes    reduces the vertical padding
  Body prose in a section becomes the intro paragraph under the heading.

  ENTRY FIELDS BY LAYOUT

  cards   tag, date, meta, link, wide: yes, specs
  log     when, where, who, metrics
  list    venue, role
  panels  tag, meta, item     bullets become the dotted list
  rows    items

  specs and metrics take pairs separated by |, written label = value
     specs: Process = SKY130 | Die = 388 x 378 um | DRC = clean*
  A * at the end of a value turns it green. Use it for results that passed.
  metrics reads the same way: metrics: AUC = 0.94 | accuracy = 88%

  Inline you can use [link text](https://example.com) and `code`.

  TO ADD A PROJECT: copy any ## block below, change the words, done.
  Order on the page follows order in this file.
==============================================================================
-->


# Chips
page: work
layout: cards
tight: yes
eyebrow: ASIC design
accent: silicon
heading: Digital systems.

## 2×2 systolic matrix multiplier
tag: RTL to GDSII
date: 2026
meta: SystemVerilog · OpenLane · OpenROAD · Magic · KLayout
link: https://github.com/raghuavy/2x2_systolic_array_matrix_mult
wide: yes
specs: Process = SKY130 | Die = 388 × 378 µm | Clock = 50 MHz | Setup / hold = Met* | DRC = Clean* | XOR = Passed*

- Designed four processing elements and verified data movement with a skewed-input testbench.
- Completed synthesis, placement, clock tree synthesis, routing and physical verification.

## Five-stage RISC-V cores
tag: Stone Arch Silicon
date: 2026–present
meta: SystemVerilog · Design Compiler · Innovus
link: https://github.com/raghuavy/RISC_V_64I

- Built a shared synthesis and place-and-route flow for RV32I and RV64I pipelines.
- Implemented forwarding and hazard detection in RV64I and tested the core with a bubble-sort program.

## 8-bit posit codec
tag: UROP
date: Fall 2026
meta: Prof. Yu (Kevin) Cao · University of Minnesota
specs: Encodings checked = 256 / 256* | Reference = SoftPosit

- Developing the SystemVerilog codec for an open-source arithmetic unit in a team of three.
- Checked every input encoding using cocotb and Verilator.

## SKY130 SoC integration
tag: In progress
date: 2026–present
meta: ASIC Network · UC Berkeley

- Coordinate block interfaces and IP integration across university teams using a shared Chipyard design.

## TSMC 180 nm tapeout
tag: Planned
date: 2026–2027
meta: Stone Arch Silicon · ASIC Network · UCLA

- Lead design and verification planning for a shared tapeout with UCLA.

# Boards
page: work
layout: cards
eyebrow: Electronics
accent: silicon
heading: Embedded hardware.

## Line-following robot controller
tag: Mixed-signal PCB
date: Jul–Oct 2026
meta: SMTA Bright Electronics Manufacturing Challenge · UMN GND_Hogs

- Designed a PIC18 motor controller in Altium with closed-loop speed control at 1,080 encoder counts per revolution.
- Fixed a motor supply voltage issue, revised current sensing and delivered fabrication and assembly files.

## Avionics and state estimation
tag: UMN Rocket Team
date: Sep 2024–present
meta: Altium · MATLAB · Simulink

- Designed a four-layer CAN backplane with LoRa telemetry on a separate board.
- Built a multisensor flight phase estimator and generated embedded C for the flight computer.

# Research log
page: research
layout: log
tight: yes

## Gravitational-wave classification
when: Jan 2024–present
where: LIGO Scientific Collaboration
who: Prof. Michael Coughlin · University of Minnesota
metrics: AUC = 0.94 | Accuracy = 88% | Published in = PASP

Built a low-latency classifier to distinguish astrophysical signals from detector noise. Now using uncertainty estimates to flag unusual events.

## Neutrino energy reconstruction
when: May 2025–present
where: DUNE and NOvA

Co-developed a loss function that enforces kinematic constraints when estimating neutrino energy.

## Cryogenic neuromorphic circuits
when: Jan 2026–present
where: University of Minnesota
who: Prof. Vlad Pribiag

Simulate Josephson junction circuits in PyTorch and automate millikelvin measurements with QCoDeS and a Lake Shore 372.

## Astronomical transients
when: Ongoing
where: Anomaly detection

Track how classification probabilities change with each observation to distinguish unusual transients from events with sparse early data.

# Papers
page: research
layout: list
alt: yes
eyebrow: Publications and service
accent: research
heading: Research record.

## Astrophysical or Terrestrial: ML Classification of GW Candidates
venue: PASP
role: Published

## Anomaly Detection of Astronomical Transients via Temporal Belief Trajectories in Evidential Deep Learning
venue: In preparation
role: First author

## Can Self-Consistent Kinematic Constraints Be Enforced within Neutrino Energy Estimators?
venue: In preparation
role: Contributing author

## SpectraNet
venue: AppleCiDEr II
role: Contributing author

## IEEE International Symposium on Circuits and Systems (ISCAS 2027)
venue: Peer review
role: Two manuscripts

## NSF MPS-High
venue: Funding
role: Grant recipient

# Leadership
page: about
layout: panels
tight: yes
eyebrow: Experience
accent: people
heading: Leadership and teaching.

## Stone Arch Silicon
tag: Founder and president
meta: University of Minnesota · 2025–present · [Club site](https://stone-arch-silicon.github.io/stone-arch-silicon/)

Secured $20,000 from UMN ECE to support undergraduate chip design. Lead teams working on RISC-V processors, accelerators and physical design.

## ASIC Network
tag: Founder
meta: [asicnetwork.net](https://asicnetwork.net/)

Coordinate shared IP and tapeout projects with student chip design teams at UC Berkeley, Cornell and Georgia Tech.

## EE 2361 · Microcontrollers
tag: Teaching assistant
meta: University of Minnesota · Fall 2025

Led labs and office hours on PIC24 architecture for approximately 30 students.

## EE 2301 · Digital Systems Design
tag: Teaching assistant
meta: University of Minnesota · Fall 2025

Taught Boolean logic, finite state machines and Verilog on Xilinx FPGAs to approximately 30 students.

# Toolbox
page: about
layout: rows
alt: yes
eyebrow: Engineering
accent: silicon
heading: Technical skills.

## RTL and verification
items: SystemVerilog, Verilog, VCS, cocotb, Verilator

## Physical design
items: Design Compiler, Innovus, OpenLane, OpenROAD, KLayout

## Circuit design
items: Virtuoso, HSPICE, LTspice, Altium

## Programming
items: C, C++, Python, CUDA, MATLAB, Bash

## Machine learning
items: PyTorch, TensorFlow, scikit-learn

## Embedded systems
items: STM32, PIC24, SPI, I²C, UART, CAN
