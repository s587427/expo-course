# Expo + React Native 專案重點總覽

## 目錄（對應檔案/符號）

- 專案設定： [package.json](package.json)
- 全域 Root Layout（Providers）： [src/app/\_layout.tsx](src/app/_layout.tsx)
- 認證上下文與 hook： [src/shared/contexts/AuthContext.tsx](src/shared/contexts/AuthContext.tsx)（看 [`SessionProvider`](src/shared/contexts/AuthContext.tsx)、[`useSession`](src/shared/contexts/AuthContext.tsx)）
- Supabase 客戶端設定： [src/libs/supabase/supabase.ts](src/libs/supabase/supabase.ts)（看 `supabase` 變數）
- Supabase 型別： [src/libs/supabase/database.types.ts](src/libs/supabase/database.types.ts)（看 `Database`）
- Tabs Layouts / 路由： [src/app/(apps)/\_layout.tsx](<src/app/(apps)/_layout.tsx>)、[src/app/(apps)/(tabs)/\_layout.tsx](<src/app/(apps)/(tabs)/_layout.tsx>)
- 主要頁面（今日清單 / Streaks / 新增 Habit）： [src/app/(apps)/(tabs)/index.tsx](<src/app/(apps)/(tabs)/index.tsx>)、[src/app/(apps)/(tabs)/streaks.tsx](<src/app/(apps)/(tabs)/streaks.tsx>)、[src/app/(apps)/(tabs)/add-habit.tsx](<src/app/(apps)/(tabs)/add-habit.tsx>)
- Habit 卡片元件： [src/features/tabs/components/HabitCard.tsx](src/features/tabs/components/HabitCard.tsx)（看 `HabitCard`）

---

## 核心概念摘要

1. 檔案為基礎的路由（Expo Router）
   - app 資料夾即路由來源；子目錄與 `_*` 檔案控制群組與共用 UI（參考 [src/app/\_layout.tsx](src/app/_layout.tsx) 與 [src/app/(apps)/\_layout.tsx](<src/app/(apps)/_layout.tsx>)）。
   - 權限保護示例在 [src/app/(apps)/\_layout.tsx](<src/app/(apps)/_layout.tsx>) 使用 [`useSession`](src/shared/contexts/AuthContext.tsx) 做重導。

2. Provider 與 App 組態
   - 全域包裝：`GestureHandlerRootView`、`PaperProvider`（Material 3）、`SafeAreaProvider` 在 [src/app/\_layout.tsx](src/app/_layout.tsx)。
   - 認證狀態由 [`SessionProvider`](src/shared/contexts/AuthContext.tsx) 管理並提供給子元件。

3. Auth 與 Session 管理
   - 認證核心在 [src/shared/contexts/AuthContext.tsx](src/shared/contexts/AuthContext.tsx)。提供：`session`、`isLoading`、`signIn`、`signUp`、`signOut`（透過 Supabase Auth）。
   - 常見使用點：登入頁 [src/app/auth.tsx](src/app/auth.tsx) 與需要保護的 tabs layout [src/app/(apps)/\_layout.tsx](<src/app/(apps)/_layout.tsx>)。

4. Supabase（API / DB）
   - Supabase client 在 [src/libs/supabase/supabase.ts](src/libs/supabase/supabase.ts)，針對 native 設備使用 AsyncStorage 與自動 token 刷新（AppState 監聽）。
   - 資料表型別由 [src/libs/supabase/database.types.ts](src/libs/supabase/database.types.ts) 定義（`Database`），可直接在程式中使用型別保證（例如 `Database["public"]["Tables"]["habits"]["Insert"]` 在 [src/app/(apps)/(tabs)/add-habit.tsx](<src/app/(apps)/(tabs)/add-habit.tsx>) 被使用）。

5. Habit 功能重點
   - 清單與完成狀態：在 [src/app/(apps)/(tabs)/index.tsx](<src/app/(apps)/(tabs)/index.tsx>) 讀取 `habits` 與 今日完成的 `habit_completions`，並傳給 [`HabitCard`](src/features/tabs/components/HabitCard.tsx)。
   - 新增 Habit：在 [src/app/(apps)/(tabs)/add-habit.tsx](<src/app/(apps)/(tabs)/add-habit.tsx>) 用 `supabase.from("habits").insert(...)`，並以 `Database` 型別定義插入資料結構。
   - Streaks 計算：在 [src/app/(apps)/(tabs)/streaks.tsx](<src/app/(apps)/(tabs)/streaks.tsx>) 讀取 `habit_completions` 並以日期差計算 streak、bestStreak、total。

6. UI 與手勢
   - 卡片側滑以「刪除 / 完成」操作：[`HabitCard`](src/features/tabs/components/HabitCard.tsx) 使用 `react-native-gesture-handler` 的 swipeable（Reanimated 版本）並呼叫 supabase API 執行刪除或新增 completion。
   - 使用 react-native-paper 提供的元件（`Text`, `Surface`, `Card`, `Button`, `TextInput` 等），主題由 `PaperProvider` 管理（在 [src/app/\_layout.tsx](src/app/_layout.tsx)）。

7. 路由與畫面聚焦
   - 因為 native 的 route 切換不會 unmount 元件，專案使用 `useFocusEffect`（來自 expo-router）在畫面獲得焦點時重新抓取資料（見 [src/app/(apps)/(tabs)/index.tsx](<src/app/(apps)/(tabs)/index.tsx>) 與 [src/app/(apps)/(tabs)/streaks.tsx](<src/app/(apps)/(tabs)/streaks.tsx>)）。

---

## 常用指令

- 安裝套件：`npm install`（參考 [package.json](package.json)）
- 啟動：`npm run start` 或 `npx expo start`（[package.json scripts](package.json)）

---

## 重要檔案快速參考

- Root providers / entry: [src/app/\_layout.tsx](src/app/_layout.tsx)
- Auth context: [src/shared/contexts/AuthContext.tsx](src/shared/contexts/AuthContext.tsx)（包含 `SessionProvider` / `useSession`）
- Supabase client: [src/libs/supabase/supabase.ts](src/libs/supabase/supabase.ts)（`supabase`）
- Database types: [src/libs/supabase/database.types.ts](src/libs/supabase/database.types.ts)（`Database`）
- 今日清單: [src/app/(apps)/(tabs)/index.tsx](<src/app/(apps)/(tabs)/index.tsx>)
- Streaks: [src/app/(apps)/(tabs)/streaks.tsx](<src/app/(apps)/(tabs)/streaks.tsx>)
- 新增 Habit: [src/app/(apps)/(tabs)/add-habit.tsx](<src/app/(apps)/(tabs)/add-habit.tsx>)
- Habit 卡片元件: [src/features/tabs/components/HabitCard.tsx](src/features/tabs/components/HabitCard.tsx)

---

## 補充 / 給 Web 開發者的說明（修正與核心知識）

- 開發環境
  - 推薦 Node 版本：v24.11.1（專案或 CI 建議鎖定版本，開發可用 nvm/nvs 管理）。

- View / Text 對應
  - View ≈ HTML 的 div（容器、版面）、Text ≈ p 或 span（文字節點）。Text 必須包住所有顯示文字，不能直接在 View 裡放字串。
  - 沒有 DOM、沒有 CSS 檔；樣式用 JavaScript 物件（StyleSheet 或 inline style），採用 Flexbox 為預設排版方式，細節（例如預設 flexDirection）與 web 不同。

- 路由與 app 資料夾
  - Expo Router 是基於檔案的路由，跟 Next.js 類似，但 native route 切換通常不會 unmount component。
  - \_layout.tsx 用來放共用 UI（Providers、根 layout、群組路由保護等）。

- 畫面生命週期差異（重要）
  - 因為 native route 切換不一定會 unmount，useEffect 在回到頁面時不會重新跑。若要在頁面切回時重新抓資料，使用 useFocusEffect（或 router 的 focus hooks）。
  - 若要偵測 App 背景/前景，可使用 AppState。

- local storage 與 Supabase Auth
  - native 上沒有 localStorage，Supabase 的 token 存取應改用 AsyncStorage（或 secure storage）。專案用 AsyncStorage 並監聽 AppState 做 token refresh。
  - 登入/登出流程與 web 類似但要處理 native 的存取與 refresh 流程（例如 expo-auth-session 或 Supabase 提供的 native 指南）。

- 手勢、動畫與原生相依
  - 使用 react-native-gesture-handler、react-native-reanimated 等套件時，需正確安裝與設定（Reanimated 需要 babel plugin 與 native build）。在 Layout 根層包 GestureHandlerRootView。
  - 若開發中遇到原生模組，Expo Managed workflow 可能受限，需考慮 EAS build 或使用 Development Client。

- 開發流程與工具
  - 啟動：npm run start 或 npx expo start。會打開 Metro bundler / Expo DevTools。
  - 測試到裝置：可用 Expo Go（Managed workflow）或用 EAS / dev client 測試原生模組。
  - 在 Windows 上常用 Android emulator（Android Studio）或實機（adb devices），無法直接跑 iOS（需 macOS）。

- 常見陷阱
  - 不要把 DOM 或 browser-specific API（document、window.localStorage）當成可用。
  - Text 元件必須包文字；多層嵌套 layout 時注意 SafeArea（特別是 iOS 舊機型）與 padding。
  - 路由保護要用 Context/Session + 檔案分組（route groups）做 redirect，而不是只靠 useEffect。

- 快速檢查清單（啟動 new Expo 專案時）
  - 檢查 package.json scripts、expo SDK 版本、react-native-reanimated 的 babel 設定、react-native-gesture-handler 是否在 root 包裝。
  - 確認 Supabase client 使用 AsyncStorage 並處理 token refresh（有 AppState 監聽）。

- 參考連結（筆記來源 / 延伸閱讀）
  - Expo Router Auth example: https://docs.expo.dev/router/advanced/authentication-rewrites/#using-react-context-and-route-groups
  - Supabase + Expo (Auth / AsyncStorage): https://supabase.com/docs/guides/auth/quickstarts/with-expo-react-native-social-auth?queryGroups=auth-store&auth-store=async-storage#building-the-app
  - Supabase JS reference: https://supabase.com/docs/reference/javascript/select
  - React Native Reanimated: https://docs.swmansion.com/react-native-reanimated/docs/
  - react-native-gesture-handler: https://docs.swmansion.com/react-native-gesture-handler/docs/
  - 教學影片（參考）：https://www.bilibili.com/video/BV1kdabzJE9s/

---
