#!/bin/bash

# features内のファイルのimport更新
find src/features -name "*.tsx" -o -name "*.ts" | while read file; do
  # 相対パスを@/に変換
  sed -i '' "s|from '\.\./\.\./components/common/|from '@/shared/components/ui/|g" "$file"
  sed -i '' "s|from '\.\./\.\./components/layout/|from '@/shared/components/layout/|g" "$file"
  sed -i '' "s|from '\.\./components/common/|from '@/shared/components/ui/|g" "$file"
  sed -i '' "s|from '\.\./components/layout/|from '@/shared/components/layout/|g" "$file"
  sed -i '' "s|from './components/common/|from '@/shared/components/ui/|g" "$file"
  sed -i '' "s|from '\.\./\.\./hooks/|from '@/features/|g" "$file"
  sed -i '' "s|from '\.\./\.\./utils/|from '@/shared/utils/|g" "$file"
  sed -i '' "s|from '\.\./\.\./types/|from '@/features/|g" "$file"
  sed -i '' "s|from '\.\./hooks/|from '@/features/|g" "$file"
  sed -i '' "s|from '\.\./utils/|from '@/shared/utils/|g" "$file"
  sed -i '' "s|from './commands'|from '@/features/command-palette/commands'|g" "$file"
  sed -i '' "s|from './useCommandPalette'|from '@/features/command-palette/hooks/useCommandPalette'|g" "$file"
done

# shared内のファイルのimport更新
find src/shared -name "*.tsx" -o -name "*.ts" | while read file; do
  sed -i '' "s|from '\.\./\.\./utils/|from '@/shared/utils/|g" "$file"
  sed -i '' "s|from '\.\./utils/|from '@/shared/utils/|g" "$file"
done

echo "Import更新完了"
