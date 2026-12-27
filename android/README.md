# 말문 안드로이드 앱

`app/` 폴더의 웹앱을 WebView로 담은 앱입니다. 웹앱을 고치면 다시 빌드만 하면 됩니다(빌드할 때 `../app`을 앱 안으로 복사해요).

## 빌드

필요한 것: JDK 17, Android SDK(platform 34, build-tools 34).

```sh
cd android
echo "sdk.dir=/path/to/android-sdk" > local.properties
./gradlew assembleRelease
# 결과: app/build/outputs/apk/release/app-release.apk
```

## 서명 키

서명 키는 저장소에 넣지 않아요. `android/keystore.properties`(git 제외)에 아래처럼 적어 두면 그 키로 서명하고, 없으면 디버그 키로 서명해요.

```properties
storeFile=malmun.keystore
storePassword=...
keyAlias=malmun
keyPassword=...
```

같은 키로 서명해야 새 버전이 기존 앱 위에 설치되고 기록이 남아요. 키가 바뀌어 지우고 다시 설치해야 할 때는, 지우기 전에 앱의 **기록 옮기기**로 코드를 복사해 두었다가 새 앱에 붙여 넣으세요.

새 버전을 낼 때는 `app/build.gradle`의 `versionCode`를 1 올리세요.
