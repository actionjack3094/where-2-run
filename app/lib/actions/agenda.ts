"use server";

import {
  submitCommunityPrompt as fileCommunityPrompt,
  submitStatewideIssue as fileStatewideIssue,
  togglePromptUpvote as flipPromptUpvote,
} from "@/lib/actions/agenda";

export async function submitCommunityPrompt(primaryId: string, title: string, content: string) {
  return fileCommunityPrompt(primaryId, title, content);
}

export async function submitStatewideIssue(primaryId: string, title: string, content: string) {
  return fileStatewideIssue(primaryId, title, content);
}

export async function togglePromptUpvote(promptId: string) {
  return flipPromptUpvote(promptId);
}
