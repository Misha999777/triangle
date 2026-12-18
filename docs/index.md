# Triangle

Self-balancing reaction wheel robot project, powered by the **Raspberry Pi Pico 2** (RP2350).

<img width="320" height="320" alt="Triangle demo image" src="https://github.com/user-attachments/assets/0581bb6a-d331-43c2-a018-158344336e4d" />

## Features
-   **Field Oriented Control (FOC)**: Implements commutation for the BLDC motor using Space Vector Pulse Width Modulation (SVPWM) (via Inverse Park/Clarke transforms).
-   **Dual-Core Architecture**:
    -   **Core 0**: Handles the IMU readings and the balancing control loop.
    -   **Core 1**: Dedicated to the high-frequency motor control loop (FOC/Commutation) to ensure smooth motor operation.
-   **Auto-Calibration**: Calibrates the gyroscope and motor encoder on first boot, then finds its balance angle. See [Calibration](/software/calibration).

## About the Project
This site contains documentation on how to build, program, and tune the Triangle self-balancing robot. See the sidebar for detailed information on Hardware, Software Architecture, and Build Guides.
