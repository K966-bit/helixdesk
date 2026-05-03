export type AddRequesterCommentState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialAddRequesterCommentState: AddRequesterCommentState = {
  status: "idle",
};
