"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HRMS_API, HRMS_QUERY_KEYS } from "@/constants/hrms";
import { api } from "@/lib/hrms/api-client";
import type {
  BlogAdminListItem,
  BlogFilters,
  BlogImageUploaded,
  BlogPostAdmin,
  BlogPostInput,
  BlogStatus,
} from "@/types/hrms";

export function useBlogList(filters: BlogFilters) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.blogList(filters),
    queryFn: () =>
      api.getPage<BlogAdminListItem[]>(HRMS_API.blog.posts, {
        search: filters.search.trim(),
        status: filters.status,
        page: filters.page,
      }),
    placeholderData: keepPreviousData,
  });
}

export function useBlogPost(id: string | null) {
  return useQuery({
    queryKey: HRMS_QUERY_KEYS.blogPost(id ?? ""),
    queryFn: () => api.get<BlogPostAdmin>(HRMS_API.blog.post(id ?? "")),
    enabled: !!id,
    // The form is filled once from this data: load fresh, never refetch under the editor.
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

function useSavedPost() {
  const queryClient = useQueryClient();
  return (saved: BlogPostAdmin) => {
    queryClient.setQueryData(HRMS_QUERY_KEYS.blogPost(saved.id), saved);
    return queryClient.invalidateQueries({ queryKey: [...HRMS_QUERY_KEYS.blog, "list"] });
  };
}

export function useSaveBlogPost(id: string | null) {
  const onSaved = useSavedPost();
  return useMutation({
    mutationFn: (input: BlogPostInput) =>
      id ? api.put<BlogPostAdmin>(HRMS_API.blog.post(id), input) : api.post<BlogPostAdmin>(HRMS_API.blog.posts, input),
    onSuccess: onSaved,
  });
}

export function useSetBlogStatus() {
  const onSaved = useSavedPost();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BlogStatus }) =>
      api.patch<BlogPostAdmin>(HRMS_API.blog.status(id), { status }),
    onSuccess: onSaved,
  });
}

export function useDeleteBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(HRMS_API.blog.post(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HRMS_QUERY_KEYS.blog }),
  });
}

export function useUploadBlogImage() {
  return useMutation({
    mutationFn: (file: File) => api.upload<BlogImageUploaded>(HRMS_API.blog.images, file),
  });
}
