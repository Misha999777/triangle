# Building the Firmware

This project uses the **Raspberry Pi Pico SDK** and **CMake**.

## Prerequisites

Ensure you have the following installed on your system:

1.  CMake
2.  Ninja
3.  Arm Toolchain
4.  Raspberry Pi Pico SDK

**Environment Variables:**
Ensure `PICO_SDK_PATH` is set to the location of your pico-sdk.
Ensure `PICO_TOOLCHAIN_PATH` is set to your ARM toolchain directory.

## Build Instructions

1.  Clone the repository:
    ```bash
    git clone https://github.com/Misha999777/triangle.git
    cd triangle
    ```
2.  Configure and build with the `release` preset (`debug` is also available):
    ```bash
    cmake --preset release
    cmake --build --preset release
    ```
    Output goes to `build/<preset>/`.

## Flashing the Pico 2

1.  Hold the `BOOTSEL` button on the Pico 2.
2.  Plug it into your computer via USB.
3.  The Pico will mount as a mass storage device named `RPI-RP2`.
4.  Copy the generated `triangle.uf2` file from the `build/release/` directory to the `RPI-RP2` drive.
5.  The Pico will automatically reboot and start running the firmware.
