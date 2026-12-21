# Triangle

Self-balancing reaction wheel robot project, powered by the **Raspberry Pi Pico 2** (RP2350).

<img width="320" height="320" alt="Triangle demo image" src="https://github.com/user-attachments/assets/0581bb6a-d331-43c2-a018-158344336e4d" />

## Features
-   **Field Oriented Control (FOC)**: Implements commutation for the BLDC motor using sinusoidal Pulse Width Modulation (SPWM) (via Inverse Park/Clarke transforms).
-   **Single-Core Scheduling**: Both loops run on core 0. See [Software Architecture](/software/architecture).
    -   **Motor loop**: FOC runs at 24 kHz from the PWM interrupt, in sync with the PWM.
    -   **Balance loop**: Reads the IMU and runs the balancing controller at 500 Hz.
-   **Auto-Calibration**: Calibrates the gyroscope and motor encoder on first boot, then finds its balance angle. See [Calibration](/software/calibration).

## About the Project
This site contains documentation on how to build, program, and tune the Triangle self-balancing robot. See the sidebar for detailed information on Hardware, Software Architecture, and Build Guides.
