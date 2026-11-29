import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./client";
import type {
  PaginatedResponse,
  QuestionSummary,
  QuestionDetail,
  SortOrder,
} from "./types";

// ── API functions ───────────────────────────────────────────

interface GetQuestionsParams {
  /** v2 service slug */
  service?: string;
  /** v2 trade slug */
  trade?: string;
  authorId?: string;
  page?: number;
  perPage?: number;
  sort?: "createdAt" | "answerCount";
  order?: SortOrder;
}

export async function getQuestions(
  params: GetQuestionsParams = {},
): Promise<PaginatedResponse<QuestionSummary>> {
  const res = await api.get<PaginatedResponse<QuestionSummary>>("/questions", {
    params,
  });
  return res.data;
}

export async function getQuestion(id: string): Promise<QuestionDetail> {
  const res = await api.get<QuestionDetail>(`/questions/${id}`);
  return res.data;
}

export async function createQuestion(data: {
  title: string;
  body: string;
  /** Optional; the server derives the service from it. */
  tradeSlug?: string;
  /** Used only when no trade is given. */
  serviceSlug?: string;
  /** Show "Anonymous" instead of the asker's name to everyone else. */
  hideAuthorName?: boolean;
}): Promise<{ id: string }> {
  const res = await api.post<{ id: string }>("/questions", data);
  return res.data;
}

export async function createAnswer(
  questionId: string,
  body: string,
): Promise<{ id: string }> {
  const res = await api.post<{ id: string }>(
    `/questions/${questionId}/answers`,
    { body },
  );
  return res.data;
}

export async function toggleAnswerLike(
  answerId: string,
): Promise<{ liked: boolean; likesCount: number }> {
  const res = await api.post<{ liked: boolean; likesCount: number }>(
    `/answers/${answerId}/like`,
  );
  return res.data;
}

export async function markBestAnswer(answerId: string): Promise<void> {
  await api.patch(`/answers/${answerId}/best`);
}

export async function updateAnswer(
  answerId: string,
  body: string,
): Promise<{ id: string }> {
  const res = await api.patch<{ id: string }>(`/answers/${answerId}`, { body });
  return res.data;
}

export async function deleteAnswer(answerId: string): Promise<void> {
  await api.delete(`/answers/${answerId}`);
}

// ── Query keys ──────────────────────────────────────────────

export const questionKeys = {
  all: ["questions"] as const,
  list: (params: GetQuestionsParams) => ["questions", "list", params] as const,
  detail: (id: string) => ["questions", "detail", id] as const,
};

// ── Hooks ───────────────────────────────────────────────────

export function useQuestions(params: GetQuestionsParams = {}) {
  return useQuery({
    queryKey: questionKeys.list(params),
    queryFn: () => getQuestions(params),
  });
}

export function useQuestion(id: string) {
  return useQuery({
    queryKey: questionKeys.detail(id),
    queryFn: () => getQuestion(id),
    enabled: !!id,
  });
}

export function useCreateQuestion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createQuestion,
    onSuccess: () => qc.invalidateQueries({ queryKey: questionKeys.all }),
  });
}

export function useCreateAnswer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, body }: { questionId: string; body: string }) =>
      createAnswer(questionId, body),
    onSuccess: (_, { questionId }) => {
      qc.invalidateQueries({ queryKey: questionKeys.detail(questionId) });
      qc.invalidateQueries({ queryKey: questionKeys.all });
    },
  });
}

export function useToggleAnswerLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: toggleAnswerLike,
    onSuccess: () => qc.invalidateQueries({ queryKey: questionKeys.all }),
  });
}

export function useUpdateAnswer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ answerId, body }: { answerId: string; body: string }) =>
      updateAnswer(answerId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: questionKeys.all }),
  });
}

export function useDeleteAnswer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ answerId }: { answerId: string }) => deleteAnswer(answerId),
    onSuccess: () => qc.invalidateQueries({ queryKey: questionKeys.all }),
  });
}

export function useMarkBestAnswer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markBestAnswer,
    onSuccess: () => qc.invalidateQueries({ queryKey: questionKeys.all }),
  });
}
