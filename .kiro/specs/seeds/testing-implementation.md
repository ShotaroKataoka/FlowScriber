# SPEC Seed: Testing Implementation

**Status**: Seed (未着手)  
**Priority**: High  
**Created**: 2025-11-13

## Background

「テスタビリティ」を謳っているが、テストが全く実装されていない。

## Gap Analysis

### 現状
- テストファイルが存在しない
- Coreは純粋なRustで、テストしやすい設計のはず
- しかし実際のテストがゼロ

### クオリティラインとの乖離
```
Design Philosophy: "テスタビリティ: Coreは純粋なRustで、テストしやすく保つ"
現実: テストが1つもない
```

## Scope (想定)

### In Scope
- Rust Core層のユニットテスト
- 重要なビジネスロジックのテスト
- CI/CDへのテスト組み込み

### Out of Scope
- E2Eテスト（初期段階では）
- UIコンポーネントテスト（初期段階では）
- カバレッジ100%（現実的でない）

## Approach (候補)

### Rust側
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_session_manager_create() {
        // ...
    }
}
```

### TypeScript側（将来）
- Vitest
- React Testing Library

## Priority Targets

1. **SessionManager**: セッション管理ロジック
2. **ClickDetector**: クリック検出ロジック
3. **VideoProcessor**: 動画処理ロジック

## Next Steps

1. テストフレームワークの選定（Rustは標準、TSはVitest）
2. 最も重要なCore機能から着手
3. CI/CDに組み込み

## Notes

- 既存コードを壊さないこと
- テストを書きやすいようにリファクタリングが必要な場合は別SPEC化
