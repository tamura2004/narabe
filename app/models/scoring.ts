import type { Question } from "./questions";
import type { ItemStatus } from "../components/SortableList";

export const POINTS_PER_QUESTION = 10; // 10問×10点 = 100点満点

// 1問の採点結果
export type QuestionResult = {
  question: Question;
  userOrder: string[];
  statuses: ItemStatus[]; // userOrder と同じ並び
  correctCount: number; // 正しい位置にあった項目数
  points: number; // この問題の得点
  isPerfect: boolean;
};

// 弱点（位置を間違えた項目）
export type Weakness = {
  category: string;
  prompt: string;
  item: string;
  correctPosition: number; // 1始まり
  userPosition: number; // 1始まり
};

// 配列をシャッフルする（正解とまったく同じ並びにならないように）
export function shuffleQuestion(items: string[]): string[] {
  if (items.length <= 1) return [...items];
  let shuffled: string[];
  do {
    shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  } while (shuffled.every((v, i) => v === items[i]));
  return shuffled;
}

// 1問を採点する
export function gradeQuestion(
  question: Question,
  userOrder: string[],
): QuestionResult {
  const correct = question.items;
  const statuses: ItemStatus[] = userOrder.map((item, i) =>
    item === correct[i] ? "correct" : "wrong",
  );
  const correctCount = statuses.filter((s) => s === "correct").length;
  const points = Math.round((correctCount / correct.length) * POINTS_PER_QUESTION);
  return {
    question,
    userOrder,
    statuses,
    correctCount,
    points,
    isPerfect: correctCount === correct.length,
  };
}

// 採点結果から弱点（位置を間違えた項目）を抽出する
export function extractWeaknesses(result: QuestionResult): Weakness[] {
  const correct = result.question.items;
  const weaknesses: Weakness[] = [];
  result.userOrder.forEach((item, i) => {
    if (item !== correct[i]) {
      weaknesses.push({
        category: result.question.category,
        prompt: result.question.prompt,
        item,
        correctPosition: correct.indexOf(item) + 1,
        userPosition: i + 1,
      });
    }
  });
  return weaknesses;
}
