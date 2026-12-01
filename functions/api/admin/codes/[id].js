import { json, currentAdmin, audit } from "../../../_shared/admin.js";
export async function onRequestDelete({request,env,params}) {
  const admin=await currentAdmin(request,env);
  if (!admin) return json({ok:false,error:"UNAUTHORIZED"},401);
  const id=String(params.id||"");
  // Only unused or previously revoked codes can be permanently deleted.
  // Redeemed codes remain in the audit history and cannot be removed.
  const result=await env.DB.prepare("DELETE FROM activation_codes WHERE id=? AND status IN ('available','revoked')").bind(id).run();
  if (!result.meta?.changes) return json({ok:false,error:"CODE_NOT_DELETABLE"},409);
  await audit(env,admin.id,"code_deleted","activation_code",id);
  return json({ok:true});
}
