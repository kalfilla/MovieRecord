plugins {
    id("com.android.application") version "8.9.2"
    id("org.jetbrains.kotlin.android") version "2.1.21"
}
android {
    namespace = "kalfilla.movierecord.tv"
    compileSdk = 35
    defaultConfig {
        applicationId = "kalfilla.movierecord.tv"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1"
    }
}
dependencies { implementation("com.google.zxing:core:3.5.3") }
