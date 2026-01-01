# アパート清掃業務管理システム (Family App)

「アパート清掃業務管理システム」は、アパートの清掃業務に関わる各種情報を一元管理し、日々の業務効率化を支援するためのウェブアプリケーションです。主に、アパート情報、清掃記録、顧客情報、請求書発行などを管理する機能を備えています。

## 主な機能

本アプリケーションは、以下の主要機能を提供します。

* **認証機能:**
    * Googleアカウントを利用した安全なログイン認証
    * JWT (JSON Web Tokens) に基づくセッショントークン管理
    * 保護されたルートへのアクセス制御 (ミドルウェア使用)
    * ユーザープロファイル管理
    * ユーザーロールに基づいたアクセス制御 (例: ADMINのみアパート管理機能へアクセス可能)
* **ダッシュボード機能:**
    * **アパート管理 (ADMIN限定):**
        * アパート情報の登録、一覧表示、編集、削除
        * クライアントとアパートの関連付け
    * **清掃記録管理:**
        * 清掃記録の登録、一覧表示 (今月分)、編集、削除
        * 日付、アパート、金額（オプション、アパート単価を自動適用）の記録
    * **請求書管理:**
        * 新規請求書の作成 (クライアント、請求月、発行日、備考、請求元情報、清掃記録、標準項目を選択)
        * 請求書の一覧表示 (ページネーション対応、モバイルではカード形式、デスクトップではテーブル形式)
        * 請求書詳細表示/page.tsx]
        * 請求書編集/edit/page.tsx, taisii/family/taisii-family-723528cbf223afa153424d9e992f947d4ec71b2e/app/dashboard/invoice/actions.ts]
        * 請求書PDFプレビューおよびダウンロード機能
    * **請求元情報管理:**
        * 請求元情報（会社名、住所、銀行口座等）の登録、一覧表示、編集、削除
        * デフォルトの請求元情報設定
* **その他:**
    * レスポンシブデザイン (モバイル表示対応)
    * ローディング、エラー、空状態の汎用UIコンポーネント
    * トースト通知によるフィードバック
    * データベースの初期データ投入機能 (開発環境用)

## データのスコープ（重要）

本アプリは「家族/小規模チームでの共有利用」を前提としており、データの紐づき方が一部共有設計になっています。

* **アパートメントはユーザーに紐づかず、全体（共有）に紐づく**
    * 1人の管理者がアパートメントを登録し、一般ロールのユーザーはそのアパートメントに対して清掃記録を追加する想定です。
* **クライアントもユーザーに紐づかず、全体（共有）に紐づく**
    * 管理者がクライアント（取引先）を登録し、全ユーザーがそのクライアントに対する清掃記録・請求書を扱う想定です。
* **請求書や請求元情報、標準項目などはユーザーに紐づく**
    * 請求や取引に関わる情報は、ユーザー（または将来的な会社単位）で管理される前提です。

この方針は将来的な多組織対応を見越して変更される可能性がありますが、現時点では上記の共有モデルが前提です。

## 使用技術

* **フレームワーク:** Next.js 15 (Turbopack利用)
* **言語:** TypeScript
* **認証:** NextAuth.js 5
* **ORM:** Prisma
* **データベース:** PostgreSQL (マイグレーションファイルから推測)
* **スタイリング:** Tailwind CSS
* **UIコンポーネント:** shadcn/ui (Radix UIベース)
    * `Button`, `Card`, `Dialog`, `DropdownMenu`, `Avatar`, `Input`, `Select`, `Checkbox`, `Table`, `Textarea`, `Pagination`, `Sonner` (トースト通知), `Sheet`, `Popover`, `Calendar`, `Switch`, `Separator`, `Alert`, `Badge`, `Skeleton` など
* **フォーム管理:** React Hook Form
* **バリデーション:** Zod
* **日付操作:** Day.js
* **HTTPクライアント:** Fetch API
* **PDF生成:** @react-pdf/renderer
* **アイコン:** Lucide React
* **リンター・フォーマッター:** Biome
* **パッケージマネージャー:** npm または bun (package.jsonにbunの記載なし、npmの記載が主)

## セットアップ方法

### 動作環境

* Node.js 18.0.0 以上 (package.jsonのenginesフィールドで`^18.0.0 || ^20.0.0`を指定している場合あり、ここではREADME.mdの記載を優先)
* npm または bun パッケージマネージャー

### インストール手順

1.  リポジトリをクローンします:
    ```bash
    git clone [your-repository-url]
    cd family
    ```
   

2.  依存関係をインストールします:
    ```bash
    bun install
    # または
    npm install
    ```
   

3.  プロジェクトルートに `.env.local` ファイルを作成し、以下の環境変数を設定します:
    ```bash
    # Google OAuth Credentials
    GOOGLE_CLIENT_ID=your_google_client_id_here
    GOOGLE_CLIENT_SECRET=your_google_client_secret_here

    # NextAuth Configuration
    NEXTAUTH_URL=http://localhost:3000
    NEXTAUTH_SECRET=your_nextauth_secret_here # Generate with: openssl rand -base64 32

    # Database (PostgreSQL)
    DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
    ```
    DATABASE_URLはPrismaのスキーマや一般的なNext.jsプロジェクトでデータベース接続に用いられる標準的な環境変数です。 NEXTAUTH_SECRETは `openssl rand -base64 32` コマンドで生成できます。

### Google OAuth 認証情報の設定

1.  [Google Cloud Console](https://console.cloud.google.com/) にアクセスします。
2.  新規プロジェクトを作成するか、既存のプロジェクトを選択します。
3.  「APIとサービス」 > 「認証情報」に移動します。
4.  「認証情報を作成」 > 「OAuthクライアントID」をクリックします。
5.  アプリケーションの種類として「ウェブアプリケーション」を選択します。
6.  OAuthクライアントに名前を付けます。
7.  承認済みのJavaScript生成元を追加します:
    * `http://localhost:3000`
    * （デプロイする場合）本番環境のドメイン
8.  承認済みのリダイレクトURIを追加します:
    * `http://localhost:3000/api/auth/callback/google`
    * （デプロイする場合）本番環境のリダイレクトURI
9.  「作成」をクリックし、表示されたクライアントIDとクライアントシークレットを控えます。
10. これらの認証情報を `.env.local` ファイルに追加します。

### データベースの設定とマイグレーション

1.  ローカル環境または任意の方法でPostgreSQLデータベースを準備します。
2.  `.env.local` ファイルの `DATABASE_URL` を適切に設定します。
3.  Prismaマイグレーションを実行してデータベーススキーマを適用します:
    ```bash
    npx prisma migrate dev
    ```
    または、もし初期スキーマが `prisma/migrations` 内に定義済みであれば、`prisma db push` も考えられます。

### データベースの初期データ投入 (オプション)

開発環境で初期データを投入するには、以下のコマンドを実行します:
```bash
npx prisma db seed
```

これにより、`prisma/seed.ts` に定義されたサンプルデータがデータベースに登録されます。

### アプリケーションの実行

```bash
bun dev
# または
npm run dev
```

ブラウザで `http://localhost:3000` を開くとアプリケーションが表示されます。

## 認証フロー

1.  ユーザーがログインボタンをクリックします。
2.  ユーザーはGoogleの認証ページにリダイレクトされます。
3.  認証成功後、Googleはアプリケーションにリダイレクトバックします。
4.  NextAuth.jsがJWTトークンを作成し、セッションを確立します。
5.  保護されたルートはミドルウェアを使用して有効なセッションを確認します。
6.  サインイン時に、ユーザーがデータベースに存在しない場合は自動的に作成されます (デフォルトロール: USER)。
