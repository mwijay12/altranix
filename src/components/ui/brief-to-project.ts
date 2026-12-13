import type { Workspace } from "./admin-data.ts";

/** A submitted enquiry stays a brief until an admin deliberately creates a lead. */
export type ConvertibleBrief = { id:string; name:string; email:string; phone:string; company:string; projectType:string; budget:string; timeline:string; notes?:string; createdAt:string };
export function briefProjectId(briefId:string):string { return `from-brief-${briefId}`; }
export function convertBriefToLead(workspace:Workspace,brief:ConvertibleBrief):Workspace {
  const projectId=briefProjectId(brief.id);
  if(workspace.projects.some(project=>project.id===projectId))return workspace;
  const email=brief.email.trim().toLowerCase();
  const existing=email ? workspace.clients.find(client=>client.email.trim().toLowerCase()===email) : undefined;
  const baseClientId=`client-from-brief-${brief.id}`;
  const usedClientIds=new Set(workspace.clients.map(client=>client.id));
  let clientId=baseClientId;
  for(let suffix=2; usedClientIds.has(clientId); suffix++) clientId=`${baseClientId}-${suffix}`;
  const client=existing ?? {id:clientId,name:brief.name.trim(),organisation:brief.company.trim() || brief.name.trim(),email,phone:brief.phone.trim()};
  const notes=[brief.budget && `Client budget range: ${brief.budget}`,brief.timeline && `Requested timeline: ${brief.timeline}`,brief.notes && `Brief: ${brief.notes}`].filter(Boolean).join("\n");
  const date=/^\d{4}-\d{2}-\d{2}/.test(brief.createdAt) ? brief.createdAt.slice(0,10) : "";
  const project={id:projectId,name:`${brief.projectType} — ${client.organisation}`,clientId:client.id,service:brief.projectType,status:"Lead" as const,value:0,date,notes};
  return {...workspace,clients:existing?workspace.clients:[client,...workspace.clients],projects:[project,...workspace.projects]};
}
