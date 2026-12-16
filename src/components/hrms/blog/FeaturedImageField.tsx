"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { BLOG_IMAGE_TYPES, BLOG_LIMITS } from "@shared/schemas/blog";
import { BlogCover } from "@/components/blog/BlogCover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { BLOG_COPY } from "@/constants/hrms";
import { useUploadBlogImage } from "@/hooks/hrms/useBlog";
import { errorMessage } from "@/lib/hrms/api-client";
import type { FeaturedImageFieldProps } from "@/types/hrms";

const F = BLOG_COPY.form;
const INPUT_ID = "blog-featured-image";

export function FeaturedImageField({ imageUrl, onChange }: FeaturedImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadBlogImage();

  const onFile = (file: File | undefined) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    if (!(BLOG_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      toast.error("Only JPEG, PNG, WebP and GIF images are allowed.");
      return;
    }
    if (file.size > BLOG_LIMITS.imageBytes) {
      toast.error("Images must be 3 MB or smaller.");
      return;
    }
    upload.mutate(file, {
      onSuccess: (image) => {
        onChange(image);
        toast.success(BLOG_COPY.toasts.imageUploaded);
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={INPUT_ID}>{F.featuredImage}</Label>
      {imageUrl ? <BlogCover src={imageUrl} alt="" className="rounded-lg border border-border-light" sizes="400px" /> : null}
      <input
        ref={inputRef}
        id={INPUT_ID}
        type="file"
        accept={BLOG_IMAGE_TYPES.join(",")}
        className="sr-only"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={upload.isPending} onClick={() => inputRef.current?.click()}>
          <ImagePlus /> {upload.isPending ? F.uploading : imageUrl ? F.replaceImage : F.uploadImage}
        </Button>
        {imageUrl ? (
          <Button type="button" variant="ghost" size="sm" disabled={upload.isPending} onClick={() => onChange(null)}>
            <Trash2 /> {F.removeImage}
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">{F.featuredImageHint}</p>
    </div>
  );
}
