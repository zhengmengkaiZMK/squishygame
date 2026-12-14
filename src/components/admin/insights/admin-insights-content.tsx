import { useQuery } from '@tanstack/react-query';
import {
  adminCalendarStats,
  adminRareStats,
  type CalendarUserRow,
  type RareUserRow,
} from '@/api/insights';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-3xl font-bold tabular-nums">{value}</div>
      <div className="text-muted-foreground mt-1 text-sm">{label}</div>
    </div>
  );
}

function CalendarCard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-calendar-stats'],
    queryFn: () => adminCalendarStats(),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>我的日历 · 生成记录</CardTitle>
        <CardDescription>
          首页「我的日历」点击并生成链接的用户。匿名访客生成的日历不计入下方用户列表。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : isError || !data ? (
          <p className="text-muted-foreground text-sm">
            加载失败，请刷新重试。
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4">
              <Stat label="生成日历总数" value={data.totals.total} />
              <Stat label="登录用户生成" value={data.totals.attributed} />
              <Stat label="已关联用户数" value={data.totals.users} />
            </div>
            {data.users.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                暂无登录用户生成日历。
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>用户</TableHead>
                    <TableHead className="text-right">生成数量</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.users.map((row: CalendarUserRow) => (
                    <TableRow key={row.email}>
                      <TableCell>
                        <div className="font-medium">{row.email}</div>
                        {row.name && (
                          <div className="text-muted-foreground text-sm">
                            {row.name}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {row.calendars}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RareCard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-rare-stats'],
    queryFn: () => adminRareStats(),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>稀有盲盒 · 抽中记录</CardTitle>
        <CardDescription>
          抽盒玩法中开出具稀有奖品的记录，按用户汇总。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : isError || !data ? (
          <p className="text-muted-foreground text-sm">
            加载失败，请刷新重试。
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4">
              <Stat label="稀有抽出总次数" value={data.totals.draws} />
              <Stat label="抽中的用户数" value={data.totals.users} />
              <Stat label="其中免费试用" value={data.totals.trialDraws} />
            </div>
            {data.users.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                暂无用户抽中稀有奖品。
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>用户</TableHead>
                    <TableHead className="text-right">抽出次数</TableHead>
                    <TableHead className="text-right">最近一次</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.users.map((row: RareUserRow) => (
                    <TableRow key={row.email}>
                      <TableCell>
                        <div className="font-medium">{row.email}</div>
                        {row.name && (
                          <div className="text-muted-foreground text-sm">
                            {row.name}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {row.draws}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-right tabular-nums">
                        {row.latest
                          ? new Date(row.latest * 1000).toLocaleString()
                          : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function AdminInsightsContent() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">数据监测</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          日历生成与稀有盲盒的运营数据，仅管理员可见。
        </p>
      </div>
      <CalendarCard />
      <RareCard />
    </div>
  );
}
