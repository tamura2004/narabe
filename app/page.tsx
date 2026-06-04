"use client";

import { useState, useEffect, useMemo } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  Box,
  Chip,
  Button,
  Divider,
  LinearProgress,
  Alert,
  Paper,
  Stack,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import ReplayIcon from "@mui/icons-material/Replay";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { QUESTIONS } from "./models/questions";
import {
  gradeQuestion,
  extractWeaknesses,
  shuffleQuestion,
  type QuestionResult,
} from "./models/scoring";
import SortableList from "./components/SortableList";
import Confetti from "./components/Confetti";

const TOTAL = QUESTIONS.length;

export default function Home() {
  const [index, setIndex] = useState(0);
  const [order, setOrder] = useState<string[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [currentResult, setCurrentResult] = useState<QuestionResult | null>(
    null,
  );
  const [finished, setFinished] = useState(false);

  const question = QUESTIONS[index];

  // 問題が切り替わるたびにシャッフルして出題する
  useEffect(() => {
    setOrder(shuffleQuestion(question.items));
    setCurrentResult(null);
  }, [index, question.items]);

  const handleConfirm = () => {
    const result = gradeQuestion(question, order);
    setResults((prev) => [...prev, result]);
    setCurrentResult(result);
  };

  const handleNext = () => {
    if (index < TOTAL - 1) {
      setIndex((i) => i + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRetry = () => {
    setResults([]);
    setCurrentResult(null);
    setFinished(false);
    setIndex(0);
    // index が 0 のままのときは useEffect が発火しないので明示的に再シャッフル
    setOrder(shuffleQuestion(QUESTIONS[0].items));
  };

  if (finished) {
    return <ResultScreen results={results} onRetry={handleRetry} />;
  }

  const confirmed = currentResult !== null;
  const isLast = index === TOTAL - 1;

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            並べ替えクイズ
          </Typography>
          <Typography variant="body2">
            第 {index + 1} 問 / {TOTAL} 問
          </Typography>
        </Toolbar>
        <LinearProgress
          variant="determinate"
          value={(index / TOTAL) * 100}
          sx={{ height: 6 }}
        />
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 3 }}>
        <Card elevation={3}>
          <CardContent>
            <Box sx={{ display: "flex", gap: 1, mb: 1.5, flexWrap: "wrap" }}>
              <Chip label={question.category} color="primary" size="small" />
              {question.hint && (
                <Chip
                  label={question.hint}
                  variant="outlined"
                  size="small"
                  color="secondary"
                />
              )}
            </Box>

            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
              {question.prompt}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {confirmed
                ? "結果を確認して「次の問題へ」を押してください。"
                : "カードをドラッグして、上から正しい順に並べ替えましょう。"}
            </Typography>

            <SortableList
              items={order}
              onChange={setOrder}
              disabled={confirmed}
              statuses={confirmed ? currentResult.statuses : undefined}
            />

            {confirmed && (
              <Box sx={{ mt: 2 }}>
                <Alert severity={currentResult.isPerfect ? "success" : "warning"}>
                  {currentResult.isPerfect
                    ? "全問正解！正しい順番です 🎯"
                    : `${currentResult.correctCount} / ${question.items.length} 個が正しい位置でした。`}
                </Alert>

                {!currentResult.isPerfect && (
                  <Paper
                    variant="outlined"
                    sx={{ mt: 1.5, p: 1.5, bgcolor: "rgba(46,158,91,0.06)" }}
                  >
                    <Typography
                      variant="subtitle2"
                      color="success.main"
                      gutterBottom
                    >
                      正しい順番
                    </Typography>
                    <Stack spacing={0.5}>
                      {question.items.map((item, i) => (
                        <Typography key={item} variant="body2">
                          {i + 1}. {item}
                        </Typography>
                      ))}
                    </Stack>
                  </Paper>
                )}
              </Box>
            )}

            <Divider sx={{ my: 2.5 }} />

            {!confirmed ? (
              <Button
                fullWidth
                size="large"
                variant="contained"
                startIcon={<CheckIcon />}
                onClick={handleConfirm}
              >
                この順番で確定する
              </Button>
            ) : (
              <Button
                fullWidth
                size="large"
                variant="contained"
                color="secondary"
                endIcon={<NavigateNextIcon />}
                onClick={handleNext}
              >
                {isLast ? "結果を見る" : "次の問題へ"}
              </Button>
            )}
          </CardContent>
        </Card>
      </Container>
    </>
  );
}

// ========== 結果画面 ==========

function ResultScreen({
  results,
  onRetry,
}: {
  results: QuestionResult[];
  onRetry: () => void;
}) {
  const score = results.reduce((sum, r) => sum + r.points, 0);
  const weaknesses = useMemo(
    () => results.flatMap(extractWeaknesses),
    [results],
  );

  // 演出の出し分け：80点以上＝お祝い、40点以下＝励まし
  const tier: "great" | "ok" | "cheer" =
    score >= 80 ? "great" : score <= 40 ? "cheer" : "ok";

  const message =
    tier === "great"
      ? { emoji: "🎉", title: "すばらしい！", body: "よくできました！この調子です！", color: "success.main" as const }
      : tier === "cheer"
        ? { emoji: "💪", title: "ここからだよ！", body: "まちがえた問題が、いちばん伸びるチャンス。もう一度ちょうせんしてみよう！", color: "secondary.main" as const }
        : { emoji: "👍", title: "いい調子！", body: "あと少しで高得点。弱点を見直してもう一回！", color: "primary.main" as const };

  return (
    <>
      {tier === "great" && <Confetti />}
      <AppBar position="static">
        <Toolbar>
          <EmojiEventsIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="div">
            けっか発表
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Card elevation={3}>
          <CardContent sx={{ textAlign: "center", py: 4 }}>
            <Typography
              className={tier === "cheer" ? "gentle-sway" : "pop-in"}
              sx={{ fontSize: "4rem", lineHeight: 1 }}
            >
              {message.emoji}
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mt: 1, color: message.color }}
            >
              {message.title}
            </Typography>

            <Box className="pop-in" sx={{ my: 2 }}>
              <Typography
                component="span"
                sx={{ fontSize: "4.5rem", fontWeight: 900, color: message.color }}
              >
                {score}
              </Typography>
              <Typography component="span" variant="h5" color="text.secondary">
                {" "}
                / 100 点
              </Typography>
            </Box>

            <Typography variant="body1" color="text.secondary">
              {message.body}
            </Typography>
          </CardContent>
        </Card>

        {/* 問題ごとの得点 */}
        <Card elevation={2} sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
              問題ごとの得点
            </Typography>
            <Stack spacing={0.75}>
              {results.map((r, i) => (
                <Box
                  key={r.question.id}
                  sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                  <Chip label={r.question.category} size="small" />
                  <Typography variant="body2" sx={{ flexGrow: 1 }} noWrap>
                    第{i + 1}問
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: r.isPerfect ? "success.main" : "text.secondary",
                    }}
                  >
                    {r.points} 点
                  </Typography>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>

        {/* 弱点（順序を間違えた項目） */}
        <Card elevation={2} sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
              復習したい弱点（{weaknesses.length} 件）
            </Typography>
            {weaknesses.length === 0 ? (
              <Alert severity="success">弱点はありません。完ぺきです！</Alert>
            ) : (
              <Stack spacing={1}>
                {weaknesses.map((w, i) => (
                  <Paper
                    key={i}
                    variant="outlined"
                    sx={{ p: 1.25, bgcolor: "rgba(224,70,79,0.05)" }}
                  >
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <Chip label={w.category} size="small" color="error" variant="outlined" />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {w.item}
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      あなたの位置 {w.userPosition} 番目 → 正しくは {w.correctPosition} 番目
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Button
          fullWidth
          size="large"
          variant="contained"
          startIcon={<ReplayIcon />}
          onClick={onRetry}
          sx={{ mt: 3 }}
        >
          もう一度ちょうせんする
        </Button>
      </Container>
    </>
  );
}
