"use client";

import { Eye, ExternalLink, MoreHorizontal, Pencil, Send, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BlogCover } from "@/components/blog/BlogCover";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BLOG_COPY as C, HRMS_ROUTES } from "@/constants/hrms";
import { formatDate } from "@/lib/hrms/format";
import type { BlogTableProps } from "@/types/hrms";
import { BlogStatusBadge } from "./BlogStatusBadge";

const A = C.actions;

export function BlogTable({ rows, onDelete, onStatus }: BlogTableProps) {
  const router = useRouter();
  return (
    <div className="overflow-x-auto rounded-xl border border-border-light bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{C.columns.post}</TableHead>
            <TableHead className="hidden lg:table-cell">{C.columns.author}</TableHead>
            <TableHead>{C.columns.status}</TableHead>
            <TableHead className="hidden sm:table-cell">{C.columns.created}</TableHead>
            <TableHead className="hidden md:table-cell">{C.columns.published}</TableHead>
            <TableHead className="w-12 text-right">{C.columns.actions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((p) => {
            const live = p.status === "PUBLISHED";
            return (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="flex min-w-0 items-center gap-3">
                    <BlogCover src={p.featuredImageUrl} alt="" sizes="96px" className="hidden w-24 shrink-0 rounded-md sm:block" />
                    <div className="min-w-0">
                      <Link href={HRMS_ROUTES.admin.blogEdit(p.id)} className="line-clamp-2 font-medium whitespace-normal text-navy hover:text-sky">
                        {p.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">/blog/{p.slug}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden lg:table-cell">{p.authorName ?? C.noAuthor}</TableCell>
                <TableCell><BlogStatusBadge status={p.status} /></TableCell>
                <TableCell className="hidden tabular-nums sm:table-cell">{formatDate(p.createdAt)}</TableCell>
                <TableCell className="hidden tabular-nums md:table-cell">{live ? formatDate(p.publishedAt) : "—"}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={C.rowActions(p.title)} />}>
                      <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => router.push(HRMS_ROUTES.admin.blogEdit(p.id))}>
                        <Pencil /> {A.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push(HRMS_ROUTES.admin.blogPreview(p.id))}>
                        <Eye /> {A.preview}
                      </DropdownMenuItem>
                      {live ? (
                        <DropdownMenuItem onClick={() => window.open(`/blog/${p.slug}`, "_blank", "noopener")}>
                          <ExternalLink /> {A.view}
                        </DropdownMenuItem>
                      ) : null}
                      <DropdownMenuItem onClick={() => onStatus(p, live ? "UNPUBLISHED" : "PUBLISHED")}>
                        {live ? <Undo2 /> : <Send />} {live ? A.unpublish : A.publish}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => onDelete(p)}>
                        <Trash2 /> {A.delete}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
