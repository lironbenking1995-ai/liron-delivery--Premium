-- תרגומים של טקסטים מהאתר לשפות אחרות (כל משפט מתורגם פעם אחת ונשמר)
CREATE TABLE IF NOT EXISTS translations (
  lang TEXT NOT NULL,
  h TEXT NOT NULL,
  src TEXT NOT NULL,
  out TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (lang, h)
);
