cmake_minimum_required(VERSION 3.20)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(PICO_BOARD pico2)
include($ENV{PICO_SDK_PATH}/external/pico_sdk_import.cmake)

project(triangle VERSION 1.0.0 LANGUAGES C CXX)
pico_sdk_init()

file(GLOB_RECURSE SOURCES "src/*.cpp")
add_executable(triangle ${SOURCES})

target_link_libraries(triangle
    pico_stdlib
    pico_multicore
    hardware_spi
    hardware_i2c
    hardware_pwm
    hardware_adc
)

pico_enable_stdio_usb(triangle 1)
pico_add_extra_outputs(triangle)
