#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
export JAVA_HOME="/home/shado/envs/jdk-17"
export ANDROID_HOME="/home/shado/envs/android-sdk"
export ANDROID_SDK_ROOT="/home/shado/envs/android-sdk"
export GRADLE_HOME="/home/shado/envs/gradle-8.5"
export PATH="$JAVA_HOME/bin:$GRADLE_HOME/bin:$PATH"

cd "$ROOT"
gradle --no-daemon --max-workers=1 assembleDebug
