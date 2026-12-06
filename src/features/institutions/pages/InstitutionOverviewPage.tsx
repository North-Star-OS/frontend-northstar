import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowRight,
  Building2,
  Pencil,
  RefreshCw,
  UserRoundPlus,
} from "lucide-react";
import { ConfirmDialog } from "@/shared/components";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ApiError } from "@/shared/api/ApiError";
import { AuthMessage } from "@/features/auth";
import {
  useDeleteInstitution,
  useInstitution,
  useReplacePrincipal,
  useResendPrincipalInvite,
  useUpdateInstitutionStatus,
} from "..";
import {
  InstitutionActionDialog,
  type InstitutionAction,
} from "../components/InstitutionActionDialog";
import { InstitutionInsights } from "../components/InstitutionInsights";
import { InstitutionAttendanceReports } from "@/features/attendance";

export function InstitutionOverviewPage() {
  const { institutionId = "" } = useParams();
  const institution = useInstitution(institutionId);
  const setStatus = useUpdateInstitutionStatus(institutionId);
  const remove = useDeleteInstitution(institutionId);
  const resend = useResendPrincipalInvite(institutionId);
  const replace = useReplacePrincipal(institutionId);
  const { user } = useAuth();
  const { notify } = useSnackbar();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<InstitutionAction | null>(null);
  const [activateOpen, setActivateOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  if (institution.isLoading)
    return (
      <div role="status" className="space-y-4">
        <div className="h-28 animate-pulse rounded-xl bg-white" />
        <div className="h-48 animate-pulse rounded-xl bg-white" />
      </div>
    );
  if (institution.error || !institution.data)
    return (
      <AuthMessage>
        {institution.error instanceof ApiError &&
        institution.error.status === 403
          ? "You can view only your own institution."
          : "This institution could not be found."}
      </AuthMessage>
    );
  const item = institution.data;
  const platform = user?.role.scope === "platform";
  const active = item.status === "active";
  const deleted = item.status === "deleted";
  const actionPending =
    setStatus.isPending || remove.isPending || replace.isPending;

  async function submitAction(input: {
    reason?: string;
    principal?: { name: string; email: string; phone?: string };
  }) {
    setActionError(null);
    try {
      if (dialog === "suspend") {
        await setStatus.mutateAsync({
          status: "suspended",
          reason: input.reason,
        });
        notify("Institution suspended. Its active users have been signed out.");
      } else if (dialog === "delete") {
        await remove.mutateAsync();
        notify("Institution deleted.");
        navigate("/admin/institutions", { replace: true });
      } else if (dialog === "replace-principal" && input.principal) {
        const result = await replace.mutateAsync(input.principal);
        notify(
          result.inviteSent
            ? "Principal replaced and invitation sent."
            : "Principal replaced, but the invitation email could not be sent.",
          result.inviteSent ? "success" : "warning",
        );
      }
      setDialog(null);
    } catch (cause) {
      setActionError(
        cause instanceof ApiError
          ? cause.message
          : "The requested change could not be completed.",
      );
    }
  }

  async function activateInstitution() {
    setActionError(null);
    try {
      await setStatus.mutateAsync({ status: "active" });
      notify("Institution activated.");
    } catch (cause) {
      setActionError(
        cause instanceof ApiError
          ? cause.message
          : "The institution could not be activated.",
      );
    } finally {
      setActivateOpen(false);
    }
  }

  async function resendInvite() {
    setActionError(null);
    try {
      const result = await resend.mutateAsync();
      notify(
        result.inviteSent
          ? "Principal invitation sent again."
          : "The principal invitation email could not be sent.",
        result.inviteSent ? "success" : "warning",
      );
    } catch (cause) {
      setActionError(
        cause instanceof ApiError
          ? cause.message
          : "The invitation could not be resent.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">
            {platform ? "Platform / Institutions" : "Your institution"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[24px] font-bold tracking-[-.7px]">
              {item.name}
            </h1>
            <span
              className={`rounded-full px-2 py-1 text-[8px] capitalize ${active ? "bg-[#eaf8f1] text-[#4d9c78]" : item.status === "suspended" ? "bg-[#fff4e8] text-[#c4884e]" : "bg-[#f2f3f7] text-[#727487]"}`}
            >
              {item.status}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#9294a6]">
            {item.type === "school" ? "School" : "College"} · {item.code}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {platform &&
            !deleted &&
            user?.permissions.includes("institution:update") && (
              <Link
                to={`/institutions/${item.id}/edit`}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#e8e8ef] bg-white px-3 text-[10px] font-semibold text-[#626376] no-underline"
              >
                <Pencil size={13} />
                Edit institution
              </Link>
            )}
          {platform &&
            active &&
            user?.permissions.includes("institution:status") && (
              <button
                onClick={() => setDialog("suspend")}
                className="h-9 rounded-md border border-[#e8e8ef] bg-white px-3 text-[10px] font-semibold text-[#626376]"
              >
                Suspend
              </button>
            )}
          {platform &&
            item.status === "suspended" &&
            user?.permissions.includes("institution:status") && (
              <button
                onClick={() => setActivateOpen(true)}
                className="h-9 rounded-md border border-[#cde9da] bg-[#f2fbf6] px-3 text-[10px] font-semibold text-[#3e8c67]"
              >
                Activate
              </button>
            )}
          {platform &&
            item.status === "suspended" &&
            user?.permissions.includes("institution:delete") && (
              <button
                onClick={() => setDialog("delete")}
                className="h-9 rounded-md border border-[#f1d7d5] bg-white px-3 text-[10px] font-semibold text-[#a64b48]"
              >
                Delete
              </button>
            )}
        </div>
      </header>
      {actionError && !dialog && <AuthMessage>{actionError}</AuthMessage>}
      <InstitutionInsights institutionType={item.type} />
      <InstitutionAttendanceReports institutionId={institutionId} />
      {platform &&
        item.principal?.status === "invited" &&
        user?.permissions.includes("user:invite") &&
        !deleted && (
          <div className="flex flex-col gap-3 rounded-lg border border-[#e5e2fb] bg-[#faf9ff] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-5 text-[#625d88]">
              The principal hasn’t accepted their invitation yet.
            </p>
            <button
              disabled={resend.isPending}
              onClick={() => void resendInvite()}
              className="inline-flex items-center gap-1.5 self-start text-[10px] font-semibold text-[#625ad9] disabled:opacity-50"
            >
              <RefreshCw size={12} />
              Resend invite
            </button>
          </div>
        )}
      <section className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <article className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-[#f1efff] text-[#6c63e9]">
              <Building2 size={18} />
            </span>
            <div>
              <h2 className="font-display text-[12px] font-bold">
                Institution details
              </h2>
              <p className="mt-1 text-[9px] text-[#9293a3]">
                Contact and registration information.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Info label="Institution code" value={item.code} />
            <Info label="Type" value={item.type} />
            <Info label="Email" value={item.email || "Not provided"} />
            <Info label="Phone" value={item.phone || "Not provided"} />
          </div>
        </article>
        <article className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-[12px] font-bold">Principal</h2>
              <p className="mt-1 text-[9px] text-[#9293a3]">
                Institution account owner.
              </p>
            </div>
            {platform &&
              item.principal &&
              !deleted &&
              user?.permissions.includes("user:create") && (
                <button
                  aria-label="Replace principal"
                  onClick={() => setDialog("replace-principal")}
                  className="grid size-7 place-items-center rounded-md text-[#77798b] hover:bg-[#f5f4fb]"
                >
                  <UserRoundPlus size={15} />
                </button>
              )}
          </div>
          {item.principal ? (
            <div className="mt-5 space-y-3">
              <Info label="Name" value={item.principal.name} />
              <Info label="Email" value={item.principal.email} />
              <Info label="Status" value={item.principal.status} />
            </div>
          ) : (
            <p className="mt-5 text-[10px] text-[#9294a7]">
              No principal record is available.
            </p>
          )}
        </article>
      </section>
      <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[12px] font-bold">
              Institution workspace
            </h2>
            <p className="mt-1 text-[9px] text-[#9293a3]">
              People and access configured for this institution.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {user?.permissions.includes("user:read") && (
              <Link
                to={`/institutions/${item.id}/users`}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#e8e8ef] px-3 text-[10px] font-semibold text-[#626376] no-underline"
              >
                Users <ArrowRight size={12} />
              </Link>
            )}
            {user?.permissions.includes("role:read") && (
              <Link
                to={`/institutions/${item.id}/roles`}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#e8e8ef] px-3 text-[10px] font-semibold text-[#626376] no-underline"
              >
                Roles <ArrowRight size={12} />
              </Link>
            )}
          </div>
        </div>
      </section>
      {platform && (
        <Link
          to="/admin/institutions"
          className="inline-block text-[10px] font-semibold text-[#625ad9] no-underline"
        >
          ← Back to institutions
        </Link>
      )}
      {dialog && (
        <InstitutionActionDialog
          key={dialog}
          open
          mode={dialog}
          institution={item}
          pending={actionPending || resend.isPending}
          error={actionError}
          onClose={() => {
            setDialog(null);
            setActionError(null);
          }}
          onSubmit={(input) => void submitAction(input)}
        />
      )}
      <ConfirmDialog
        open={activateOpen}
        title="Activate institution?"
        description="Users in this institution will be able to sign in again."
        recordName={item.name}
        confirmLabel={setStatus.isPending ? "Activating…" : "Activate"}
        onCancel={() => setActivateOpen(false)}
        onConfirm={() => void activateInstitution()}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-wide text-[#9293a3]">
        {label}
      </p>
      <p className="mt-1 break-words text-[10px] font-medium capitalize text-[#48495c]">
        {value}
      </p>
    </div>
  );
}
