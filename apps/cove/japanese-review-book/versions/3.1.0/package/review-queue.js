export const retryMigration = [
  {
    sql: "ALTER TABLE questions ADD COLUMN retry_order INTEGER NOT NULL DEFAULT 0",
  },
];

export function firstDue(sql, date) {
  return sql.query(
    "SELECT * FROM questions WHERE archived=0 AND due<=? " +
      "ORDER BY CASE WHEN retry_order>0 AND due=? THEN 1 ELSE 0 END, due, retry_order, id LIMIT 1",
    [date, date],
  );
}

export function isRetry(card, date) {
  return card && card.due === date && card.retry_order > 0;
}

export function gradeCard(sql, card, remembered, localDate) {
  const interval = remembered ? [1, 3, 7, 14][Math.min(card.reviews, 3)] : 0;
  const due = localDate(interval);
  const reviews = remembered ? card.reviews + 1 : 0;
  // Each grade moves the card atomically. A simultaneous grade of the same
  // revision cannot schedule it twice or erase the other window’s changes.
  const position = remembered
    ? "0"
    : "(SELECT COALESCE(MAX(retry_order),0)+1 FROM questions)";
  if (card.demo)
    return sql.execute(
      "INSERT OR IGNORE INTO questions(question,answer,due,reviews,sample,retry_order) VALUES(?,?,?,?,?," +
        position +
        ")",
      [card.question, card.answer, due, reviews, card.sample],
    );
  return sql.execute(
    "UPDATE questions SET due=?,reviews=?,retry_order=" +
      position +
      " WHERE id=? AND due=? AND reviews=? AND retry_order=? AND archived=0 AND question=? AND answer=?",
    [
      due,
      reviews,
      card.id,
      card.due,
      card.reviews,
      card.retry_order,
      card.question,
      card.answer,
    ],
  );
}
