import { tr } from '@/squishy/language';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { authClient } from '@/auth/client';
import { listUsers } from '@/api/users';
import { membership } from '@/api/club';
export const Route = createFileRoute('/admin/users')({
  loader: () => membership(),
  component: Users,
});
function Users() {
  const me = Route.useLoaderData();
  const [search, find] = useState('');
  const [pageIndex, page] = useState(0);
  const [busy, setBusy] = useState(false);
  const { data, refetch, isError, isLoading } = useQuery({
    queryKey: ['admin-users', search, pageIndex],
    queryFn: () =>
      listUsers({
        data: {
          pageIndex,
          pageSize: 10,
          search,
          sortId: 'createdAt',
          sortDesc: true,
        },
      }),
  });
  async function change(
    id: string,
    name: string,
    action: 'ban' | 'unban' | 'admin' | 'user'
  ) {
    if (!confirm(tr('Confirm {0} for {1}?', tr(action), name))) return;
    setBusy(true);
    try {
      const r =
        action === 'ban'
          ? await authClient.admin.banUser({ userId: id })
          : action === 'unban'
            ? await authClient.admin.unbanUser({ userId: id })
            : await authClient.admin.setRole({ userId: id, role: action });
      if (r.error) throw Error(r.error.message);
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tr('Change failed.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-tools">
        <h2>
          {tr('Users')} {data && '(' + data.total + ')'}
        </h2>
        <input
          type="search"
          aria-label={tr('Search members')}
          placeholder={tr('Find a name or email')}
          value={search}
          onChange={(e) => {
            find(e.target.value);
            page(0);
          }}
        />
      </div>
      {isError ? (
        <p role="alert">{tr('Could not load users.')}</p>
      ) : isLoading ? (
        <p>{tr('Loading…')}</p>
      ) : (
        <div className="scroll-table">
          <table>
            <thead>
              <tr>
                <th>{tr('Name')}</th>
                <th>{tr('Email')}</th>
                <th>{tr('Role')}</th>
                <th>{tr('Status')}</th>
                <th>{tr('Manage')}</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{tr(u.role || 'user')}</td>
                  <td>
                    {u.banned
                      ? tr('Banned')
                      : u.emailVerified
                        ? tr('Active')
                        : tr('Unverified')}
                  </td>
                  <td>
                    {me?.id === u.id ? (
                      tr('You')
                    ) : (
                      <div className="flex">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            change(u.id, u.email, u.banned ? 'unban' : 'ban')
                          }
                        >
                          {u.banned ? tr('Unban') : tr('Ban')}
                        </button>
                        <button
                          type="button"
                          disabled={busy || !u.emailVerified}
                          onClick={() =>
                            change(
                              u.id,
                              u.email,
                              u.role === 'admin' ? 'user' : 'admin'
                            )
                          }
                        >
                          {u.role === 'admin'
                            ? tr('Remove admin')
                            : tr('Make admin')}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data?.items.length && <p>{tr('No matches.')}</p>}
        </div>
      )}
      <div className="admin-tools">
        <button
          type="button"
          className="soft"
          disabled={!pageIndex}
          onClick={() => page(pageIndex - 1)}
        >
          {tr('Previous')}
        </button>
        {pageIndex + 1}
        <button
          className="soft"
          type="button"
          disabled={(pageIndex + 1) * 10 >= (data?.total ?? 0)}
          onClick={() => page(pageIndex + 1)}
        >
          {tr('Next')}
        </button>
      </div>
    </>
  );
}
