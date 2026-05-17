# 🎮 Signal Hunt — Project Description

## 🧠 Overview

**Signal Hunt** is a real-world multiplayer social deduction game inspired by Among Us and tactical GPS experiences.

Players move physically around a village or outdoor area while carrying Android devices connected to a realtime multiplayer system.

The game combines:

* GPS tracking
* live maps
* hidden roles
* QR-based tasks
* realtime communication
* signal/surveillance mechanics

into a live-action outdoor experience.

---

# 🎭 Core Gameplay

Players join a shared room using a game code.

At match start, the system secretly assigns:

* **Crewmates**
* **Impostors**

Crewmates complete tasks across the village while impostors attempt to sabotage communications and eliminate players without being discovered.

Players physically walk between locations such as:

* markets
* rooftops
* checkpoints
* riverside areas
* signal towers

while interacting with the app in realtime.

---

# 📍 Main Features

## 🗺️ Live GPS Map

Players appear as moving dots on a realtime map.

The system synchronizes:

* location
* meetings
* sabotage states
* tasks
* game events

using:
Firebase

---

# 📡 Signal-Based Gameplay

The world contains:

* strong signal zones
* weak coverage areas
* surveillance hotspots

Near “signal towers”:

* tracking becomes more accurate
* communication improves

Far from coverage:

* updates become unreliable
* sabotage becomes stronger

This creates dynamic territory control and tension.

---

# 🧩 Physical Task System

Tasks are designed for real-world movement.

Examples:

* scan QR checkpoints
* visit trusted houses
* complete timed objectives
* enter rotating station codes like:

  ```text id="proj1"
  AVX2
  NEON1
  CUDA7
  ```

The system combines:

* GPS validation
* QR scanning
* realtime syncing

to prevent remote cheating.

---

# 🚨 Meetings & Social Deduction

Players can trigger:

* emergency meetings
* body reports
* voting sessions

During meetings:

* gameplay pauses
* players discuss in real life
* votes determine eliminations

---

# 💻 Operator System

A separate operator dashboard:

* monitors the match
* displays anonymous player dots
* controls match flow

The operator cannot view:

* player roles
* hidden identities

ensuring fair gameplay.

---

# 🔊 Accessibility & Safety

The app includes:

* voice navigation
* vibration alerts
* lightweight interaction design

to reduce constant screen staring while walking outdoors.

Tasks are intended to be:

* quick
* safe
* location-aware

---

# 🏗️ Technology Stack

| Component      | Technology                           |
| -------------- | ------------------------------------ |
| Android App    | Android Studio                       |
| Backend        | Firebase                             |
| Maps           | Google Maps Platform / OpenStreetMap |
| Realtime Sync  | Firebase Realtime Database           |
| Image Uploads  | Firebase Storage                     |
| QR Tasks       | ZXing QR Scanner                     |
| Voice Guidance | Android TextToSpeech API             |

---

# 🎯 Prototype Goal

The initial prototype focuses on:

* room joining
* realtime GPS dots
* role assignment
* emergency meetings
* basic QR tasks

before expanding into:

* sabotage systems
* BLE proximity
* wearables
* advanced signal mechanics

---

# 🌍 Intended Experience

The game is designed to feel like:

* a live tactical operation
* a social deduction survival game
* a realtime village-wide multiplayer event

combining:

* strategy
* deception
* exploration
* communication
* physical movement
* realtime technology.


- And we already have the prototype map creator scaffold