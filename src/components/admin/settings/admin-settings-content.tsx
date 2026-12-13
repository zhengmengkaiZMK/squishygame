import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { getSiteSettings, updateSiteSettings } from '@/api/settings';
import {
  SETTING_CATEGORIES,
  SETTING_DEFINITIONS,
  type SettingDefinition,
} from '@/settings/keys';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { IconEye, IconEyeOff, IconLoader2 } from '@tabler/icons-react';

type SettingsValues = Record<string, string>;

function SecretInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pr-10 font-mono"
        autoComplete="off"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        aria-label={visible ? '隐藏' : '显示'}
      >
        {visible ? (
          <IconEyeOff className="size-4" />
        ) : (
          <IconEye className="size-4" />
        )}
      </button>
    </div>
  );
}

function SettingField({
  definition,
  value,
  onChange,
}: {
  definition: SettingDefinition;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={definition.key} className="flex items-center gap-2">
        {definition.label}
        {definition.requiresRestart && (
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            重启后生效
          </span>
        )}
      </Label>
      {definition.description && (
        <p className="text-xs text-muted-foreground">
          {definition.description}
        </p>
      )}
      {definition.type === 'select' ? (
        <Select value={value} onValueChange={(v) => onChange(v ?? '')}>
          <SelectTrigger id={definition.key} className="w-full">
            <SelectValue placeholder="未设置" />
          </SelectTrigger>
          <SelectContent>
            {(definition.options ?? []).map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : definition.type === 'secret' ? (
        <SecretInput value={value} onChange={onChange} placeholder="未设置" />
      ) : definition.type === 'json' || definition.type === 'markdown' ? (
        <Textarea
          id={definition.key}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="未设置"
          className={`font-mono text-xs ${
            definition.type === 'markdown' ? 'min-h-[320px]' : 'min-h-[180px]'
          }`}
          autoComplete="off"
        />
      ) : (
        <Input
          id={definition.key}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="未设置"
          className="font-mono"
          autoComplete="off"
        />
      )}
    </div>
  );
}

export function AdminSettingsContent() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<SettingsValues>({});

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => getSiteSettings(),
  });

  const saveMutation = useMutation({
    mutationFn: (values: SettingsValues) =>
      updateSiteSettings({ data: { values } }),
    onSuccess: (result) => {
      toast.success('设置已保存，已即时生效');
      queryClient.setQueryData(['admin-settings'], {
        values: result.values,
        definitions: SETTING_DEFINITIONS,
      });
      queryClient.invalidateQueries({ queryKey: ['public-settings'] });
    },
    onError: (error) => {
      toast.error(
        `保存失败：${error instanceof Error ? error.message : '未知错误'}`
      );
    },
  });

  if (isLoading || !data) {
    return (
      <div className="grid gap-4">
        {SETTING_CATEGORIES.slice(0, 3).map((cat) => (
          <Card key={cat.id}>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="grid gap-4">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const effective = { ...data.values, ...draft };

  const handleSave = (categoryId: string) => {
    const keys = SETTING_DEFINITIONS.filter(
      (d) => d.category === categoryId
    ).map((d) => d.key);
    const values: SettingsValues = {};
    for (const key of keys) {
      values[key] = effective[key] ?? '';
    }
    saveMutation.mutate(values);
  };

  const dirty = (categoryId: string) =>
    SETTING_DEFINITIONS.filter((d) => d.category === categoryId).some(
      (d) => (draft[d.key] ?? undefined) !== undefined
    );

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
        这里配置的值保存在数据库中，优先于环境变量生效。清空某项并保存即恢复使用环境变量。标记
        <span className="mx-1 rounded bg-amber-100 px-1 py-0.5 text-[11px] text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          重启后生效
        </span>
        的项目在保存后需要重启 Worker 才能生效。
      </div>

      {SETTING_CATEGORIES.map((category) => {
        const definitions = SETTING_DEFINITIONS.filter(
          (d) => d.category === category.id
        );
        if (definitions.length === 0) return null;
        return (
          <Card key={category.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle>{category.label}</CardTitle>
                <CardDescription>{definitions.length} 项配置</CardDescription>
              </div>
              <Button
                onClick={() => handleSave(category.id)}
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending && (
                  <IconLoader2 className="mr-2 size-4 animate-spin" />
                )}
                {dirty(category.id) ? '保存修改' : '保存'}
              </Button>
            </CardHeader>
            <CardContent className="grid gap-5 md:grid-cols-2">
              {definitions.map((definition) => (
                <div
                  key={definition.key}
                  className={
                    definition.type === 'markdown' || definition.type === 'json'
                      ? 'md:col-span-2'
                      : undefined
                  }
                >
                  <SettingField
                    definition={definition}
                    value={effective[definition.key] ?? ''}
                    onChange={(v) =>
                      setDraft((prev) => ({ ...prev, [definition.key]: v }))
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
