# 共通コンポーネント

このディレクトリには、アプリケーション全体で共通して使用できる UI コンポーネントが含まれています。

## 使い方

すべてのコンポーネントはインデックスからエクスポートされているため、以下のようにインポートできます：

```tsx
import {
  ErrorState,
  LoadingState,
  EmptyState,
  OperationOverlay,
} from "@/components/common";
```

## 利用可能なコンポーネント

### ErrorState

エラー状態を表示するためのコンポーネント。

```tsx
<ErrorState
  error="エラーメッセージ"
  onRetry={() => handleRetry()}
  title="カスタムタイトル" // オプション
/>
```

### LoadingState

ローディング状態を表示するためのコンポーネント。

```tsx
<LoadingState
  message="カスタムメッセージ" // オプション
  size="md" // "sm" | "md" | "lg", デフォルトは "md"
  fullScreen={false} // フルスクリーン表示、デフォルトは false
/>
```

### OperationOverlay

操作中（データ更新中など）に内容の上にオーバーレイを表示するコンポーネント。

```tsx
<OperationOverlay
  isLoading={isLoading}
  message="カスタムメッセージ" // オプション
>
  {children}
</OperationOverlay>
```

### EmptyState

データがない状態を表示するためのコンポーネント。

```tsx
<EmptyState
  title="タイトル" // オプション
  description="説明" // オプション
  icon={<CustomIcon />} // カスタムアイコン、オプション
  action={<Button>アクション</Button>} // アクションボタン、オプション
/>
```
