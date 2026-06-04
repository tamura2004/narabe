"use client";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Box, Paper, Typography } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

// 確定後に各項目へ付ける正誤状態
export type ItemStatus = "correct" | "wrong" | null;

type SortableListProps = {
  // 現在の並び順（項目テキストの配列）。一意なので id として利用する。
  items: string[];
  onChange: (items: string[]) => void;
  disabled?: boolean;
  // items と同じ並びで、各項目の正誤を渡す（確定後のみ）
  statuses?: ItemStatus[];
};

function SortableItem({
  id,
  index,
  disabled,
  status,
}: {
  id: string;
  index: number;
  disabled: boolean;
  status: ItemStatus;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled });

  const borderColor =
    status === "correct"
      ? "success.main"
      : status === "wrong"
        ? "error.main"
        : "divider";
  const bgColor =
    status === "correct"
      ? "rgba(46,158,91,0.08)"
      : status === "wrong"
        ? "rgba(224,70,79,0.08)"
        : "background.paper";

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        p: 1.5,
        borderColor,
        backgroundColor: bgColor,
        borderWidth: status ? 2 : 1,
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.85 : 1,
        boxShadow: isDragging ? 6 : 0,
        cursor: disabled ? "default" : "grab",
        touchAction: "none",
        userSelect: "none",
      }}
      style={{ zIndex: isDragging ? 10 : "auto" }}
      {...(disabled ? {} : { ...attributes, ...listeners })}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          flexShrink: 0,
          borderRadius: "50%",
          bgcolor: "primary.main",
          color: "primary.contrastText",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          fontSize: "0.9rem",
        }}
      >
        {index + 1}
      </Box>
      <Typography variant="body1" sx={{ flexGrow: 1, fontWeight: 500 }}>
        {id}
      </Typography>
      {status === "correct" && <CheckCircleIcon color="success" />}
      {status === "wrong" && <CancelIcon color="error" />}
      {!status && !disabled && (
        <DragIndicatorIcon sx={{ color: "text.disabled" }} />
      )}
    </Paper>
  );
}

export default function SortableList({
  items,
  onChange,
  disabled = false,
  statuses,
}: SortableListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.indexOf(active.id as string);
    const newIndex = items.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    onChange(arrayMove(items, oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
          {items.map((item, index) => (
            <SortableItem
              key={item}
              id={item}
              index={index}
              disabled={disabled}
              status={statuses ? statuses[index] : null}
            />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
}
