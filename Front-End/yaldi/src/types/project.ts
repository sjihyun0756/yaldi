export interface createProjectRequest {
  teamKey: number;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface member {
  memberKey: number;
  role: "OWNER" | "EDITOR" | "ADMIN";
}

export interface addProjectMemberRequest {
  members: member[];
}