import { examSessions, subjectInsights } from "@/data/analysis";
import type { SubjectInsight, TopicInsight } from "@/data/analysis";
import styles from "./page.module.css";

type EnrichedTopic = TopicInsight & {
  group: SubjectInsight["group"];
  subjectCode: SubjectInsight["subjectCode"];
  subjectName: SubjectInsight["subjectName"];
  category: SubjectInsight["category"];
  module: SubjectInsight["modules"][number]["module"];
};

const enrichedTopics: EnrichedTopic[] = subjectInsights.flatMap((subject) =>
  subject.modules.flatMap((module) =>
    module.topics.map((topic) => ({
      group: subject.group,
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      category: subject.category,
      module: module.module,
      ...topic,
    })),
  ),
);

const sureShotTopics = enrichedTopics.filter((topic) => topic.sureShot);
const upcomingFocus = sureShotTopics.filter((topic) => topic.modelMatchForDec2025);

const summaryByGroup = subjectInsights.reduce<
  Record<
    string,
    {
      subjects: number;
      theory: number;
      practical: number;
      sureShots: number;
      abcMix: Record<"A" | "B" | "C", number>;
    }
  >
>((acc, subject) => {
  if (!acc[subject.group]) {
    acc[subject.group] = {
      subjects: 0,
      theory: 0,
      practical: 0,
      sureShots: 0,
      abcMix: { A: 0, B: 0, C: 0 },
    };
  }
  const bucket = acc[subject.group];
  bucket.subjects += 1;
  bucket[subject.category.toLowerCase() as "theory" | "practical"] += 1;
  subject.modules.forEach((module) => {
    module.topics.forEach((topic) => {
      if (topic.sureShot) {
        bucket.sureShots += 1;
      }
      bucket.abcMix[topic.abc] += 1;
    });
  });
  return acc;
}, {});

const abcLegend: Record<"A" | "B" | "C", string> = {
  A: "High priority",
  B: "Reinforce",
  C: "Opportunistic",
};

const abcColor: Record<"A" | "B" | "C", string> = {
  A: "#1f7a8c",
  B: "#ff9f1c",
  C: "#adb5bd",
};

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <h1>CMA Final Dec 2025 Exam Navigator</h1>
          <p>
            Five-year trend analysis across June and December sittings with ICMAI Dec 2025 model paper
            alignment for every subject, grouped by theory and practical focus.
          </p>
        </div>
        <div className={styles.meta}>
          <span>{examSessions.length} sessions benchmarked</span>
          <span>{subjectInsights.length} subjects assessed</span>
          <span>{sureShotTopics.length} repeating topics</span>
        </div>
      </header>

      <section className={styles.groupGrid}>
        {Object.entries(summaryByGroup).map(([groupName, info]) => (
          <article key={groupName} className={styles.groupCard}>
            <header>
              <h2>{groupName}</h2>
              <p>
                {info.subjects} subjects · {info.theory} theory · {info.practical} practical
              </p>
            </header>
            <div className={styles.groupBody}>
              <div className={styles.abcStack}>
                {(["A", "B", "C"] as const).map((bucket) => (
                  <div key={bucket} className={styles.abcItem}>
                    <span
                      className={styles.abcSwatch}
                      style={{ backgroundColor: abcColor[bucket] }}
                    />
                    <div>
                      <p>
                        {bucket} · {info.abcMix[bucket]} topics
                      </p>
                      <small>{abcLegend[bucket]}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.kicker}>
                <strong>{info.sureShots}</strong>
                <span>sure-shot topics</span>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className={styles.highlightSection}>
        <div>
          <h2>Highly Important for Dec 2025</h2>
          <p>
            Prioritise these topics where the historical pattern aligns exactly with the ICMAI Dec 2025
            model question paper. Expect repeatable framing in the upcoming attempt.
          </p>
        </div>
        <div className={styles.highlightGrid}>
          {upcomingFocus.map((topic) => (
            <article
              key={`${topic.subjectCode}-${topic.module}-${topic.name}`}
              className={styles.highlightCard}
            >
              <header>
                <span className={styles.tag}>{topic.group}</span>
                <h3>{topic.subjectName}</h3>
                <p>{topic.module}</p>
              </header>
              <div className={styles.topicBody}>
                <p className={styles.topicName}>{topic.name}</p>
                <div className={styles.topicMeta}>
                  <span className={styles.metaPill}>ABC {topic.abc}</span>
                  <span className={styles.metaPill}>Avg {topic.avgWeight} marks</span>
                  <span className={styles.metaPill}>
                    {topic.sessionsAppeared.length} / {examSessions.length} sittings
                  </span>
                </div>
                <p className={styles.topicFoot}>
                  {topic.note ?? "Mirror model question blueprint; treat as mandatory coverage."}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.subjectMatrix}>
        {subjectInsights.map((subject) => (
          <article key={subject.subjectCode} className={styles.subjectCard}>
            <header className={styles.subjectHeader}>
              <div>
                <span className={styles.tag}>{subject.group}</span>
                <h2>
                  {subject.subjectCode} · {subject.subjectName}
                </h2>
                <p className={styles.subjectMeta}>
                  {subject.category} focused · Theory {subject.weightSplit.theory}% · Application{" "}
                  {subject.weightSplit.application}% · Case studies {subject.weightSplit.caseStudy}%
                </p>
              </div>
              <div className={styles.subjectLegend}>
                {(["A", "B", "C"] as const).map((bucket) => (
                  <span key={bucket} className={styles.legendPill}>
                    <span
                      className={styles.legendSwatch}
                      style={{ backgroundColor: abcColor[bucket] }}
                    />
                    {bucket}
                  </span>
                ))}
              </div>
            </header>
            <div className={styles.moduleGrid}>
              {subject.modules.map((module) => (
                <section key={module.module} className={styles.moduleColumn}>
                  <h3>{module.module}</h3>
                  <ul className={styles.topicList}>
                    {module.topics.map((topic) => (
                      <li key={topic.name} className={styles.topicRow}>
                        <div className={styles.topicHeader}>
                          <span
                            className={styles.topicIndicator}
                            style={{ backgroundColor: abcColor[topic.abc] }}
                          />
                          <span className={styles.topicTitle}>{topic.name}</span>
                        </div>
                        <div className={styles.topicStats}>
                          <span>ABC {topic.abc}</span>
                          <span>Avg {topic.avgWeight} marks</span>
                          <span>{topic.sessionsAppeared.length} sessions</span>
                          {topic.sureShot && <span className={styles.badge}>Sure Shot</span>}
                          {topic.modelMatchForDec2025 && (
                            <span className={styles.badgeAlt}>Model Match</span>
                          )}
                        </div>
                        {topic.note && <p className={styles.topicNote}>{topic.note}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
