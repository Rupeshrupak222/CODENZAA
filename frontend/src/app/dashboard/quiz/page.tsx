"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { HelpCircle, Loader2, CheckCircle2, XCircle, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { INTERNSHIP_DOMAINS } from "@/data/internship-domains";
import api from "@/lib/api";

interface Quiz {
  question: string;
  options: string[];
  correctIndex: number;
}

interface CourseWithQuiz {
  _id: string;
  title: string;
  quizzes: Quiz[];
}

export default function QuizPage() {
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<CourseWithQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState<CourseWithQuiz | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const domainId = user?.internshipDomain || user?.selectedDomain;
  const domainTitle =
    INTERNSHIP_DOMAINS.find((d) => d.id === domainId)?.title || "Your Domain";

  useEffect(() => {
    api.get("/courses")
      .then(({ data }) => {
        if (data.success) {
          const withQuiz = (data.data || []).filter(
            (c: CourseWithQuiz) => c.quizzes && c.quizzes.length > 0
          );
          setCourses(withQuiz);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const startQuiz = (course: CourseWithQuiz) => {
    setActiveQuiz(course);
    setCurrentQ(0);
    setAnswers([]);
    setShowResult(false);
  };

  const selectAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = optionIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (!activeQuiz) return;
    if (currentQ < activeQuiz.quizzes.length - 1) {
      setCurrentQ((q) => q + 1);
    } else {
      setShowResult(true);
    }
  };

  const getScore = () => {
    if (!activeQuiz) return 0;
    let score = 0;
    activeQuiz.quizzes.forEach((q, i) => {
      if (answers[i] === q.correctIndex) score++;
    });
    return score;
  };

  const resetQuiz = () => {
    setActiveQuiz(null);
    setCurrentQ(0);
    setAnswers([]);
    setShowResult(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  // Quiz Result Screen
  if (activeQuiz && showResult) {
    const score = getScore();
    const total = activeQuiz.quizzes.length;
    const percent = Math.round((score / total) * 100);

    return (
      <div className="max-w-lg mx-auto py-12 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm"
        >
          <div className={`h-16 w-16 rounded-full mx-auto flex items-center justify-center mb-4 ${
            percent >= 70 ? "bg-green-100" : "bg-amber-100"
          }`}>
            <Trophy className={`h-8 w-8 ${percent >= 70 ? "text-green-600" : "text-amber-600"}`} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Quiz Complete!</h2>
          <p className="text-3xl font-bold text-blue-600 mt-2">{score} / {total}</p>
          <p className="text-sm text-slate-500 mt-1">
            {percent >= 70 ? "Great job! You passed." : "Keep practicing. You can retry."}
          </p>
          <Button onClick={resetQuiz} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
            Back to Quizzes
          </Button>
        </motion.div>
      </div>
    );
  }

  // Active Quiz Screen
  if (activeQuiz) {
    const quiz = activeQuiz.quizzes[currentQ];
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">{activeQuiz.title}</h2>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
            {currentQ + 1} / {activeQuiz.quizzes.length}
          </span>
        </div>

        {/* Progress */}
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${((currentQ + 1) / activeQuiz.quizzes.length) * 100}%` }}
          />
        </div>

        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm"
        >
          <p className="text-base font-semibold text-slate-900 mb-4">{quiz.question}</p>
          <div className="space-y-2.5">
            {quiz.options.map((option, i) => (
              <button
                key={i}
                onClick={() => selectAnswer(i)}
                className={`w-full text-left rounded-lg border p-3.5 text-sm font-medium transition-all ${
                  answers[currentQ] === i
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-xs ${
                    answers[currentQ] === i
                      ? "border-blue-500 bg-blue-600 text-white"
                      : "border-slate-300"
                  }`}>
                    {answers[currentQ] === i && "✓"}
                  </span>
                  {option}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={resetQuiz} className="text-sm rounded-lg">
            Exit Quiz
          </Button>
          <Button
            onClick={nextQuestion}
            disabled={answers[currentQ] === undefined}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
          >
            {currentQ < activeQuiz.quizzes.length - 1 ? "Next Question" : "Finish Quiz"}
          </Button>
        </div>
      </div>
    );
  }

  // Quiz List Screen
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-blue-600" />
          Quizzes
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">Test your knowledge with course quizzes</p>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-white p-12 text-center shadow-sm">
          <HelpCircle className="h-12 w-12 text-slate-200 mx-auto mb-4" />
          <p className="text-base font-semibold text-slate-700">No quizzes available yet</p>
          <p className="text-sm text-slate-500 mt-1">
            Quizzes will appear here when courses are assigned
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map((course, i) => (
            <motion.div
              key={course._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-sm font-semibold text-slate-900">{course.title}</h3>
              <p className="text-xs text-slate-500 mt-1">
                {course.quizzes.length} questions
              </p>
              <Button
                size="sm"
                className="mt-4 text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                onClick={() => startQuiz(course)}
              >
                Start Quiz
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
