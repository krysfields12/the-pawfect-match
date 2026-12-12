import { useEffect, useRef, useState } from 'react';
import { usePageMeta } from '../lib/usePageMeta';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QUESTIONS, answersFromParams, answersToQuery, mustHaveCandidates } from '../lib/quiz';
import { rememberAnswers } from '../lib/myAnswers';
import { track } from '../lib/analytics';

const MUST_STEP = QUESTIONS.length;

export default function Quiz() {
  usePageMeta({ title: 'Dog breed quiz' });
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [answers, setAnswers] = useState(() => answersFromParams(params));
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const advanceTimer = useRef(null);

  const onMustStep = step === MUST_STEP;
  const question = QUESTIONS[step];
  const selected = question && answers[question.id];
  const total = QUESTIONS.length;

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    track('quiz_started');
    return () => clearTimeout(advanceTimer.current);
  }, []);

  const finish = (final) => {
    rememberAnswers(final);
    track('quiz_completed', { must_haves: final.must?.length || 0 });
    navigate(`/results?${answersToQuery(final)}`);
  };

  const goNext = () => setStep((s) => s + 1);

  const choose = (value) => {
    const next = { ...answers, [question.id]: value };
    // Changing an answer drops it from the must-haves if it's now "no preference".
    if (next.must) next.must = next.must.filter((id) => mustHaveCandidates(next).some((c) => c.id === id));
    setAnswers(next);
    track('quiz_answered', { question: question.id, step: step + 1 });
    clearTimeout(advanceTimer.current);
    // Move on after a short pause so the choice is visible.
    advanceTimer.current = setTimeout(goNext, 260);
  };

  const toggleMust = (id) => {
    const must = new Set(answers.must || []);
    if (must.has(id)) must.delete(id);
    else must.add(id);
    setAnswers({ ...answers, must: [...must] });
  };

  if (onMustStep) {
    const candidates = mustHaveCandidates(answers);
    return (
      <div className="page page-narrow quiz">
        <div className="quiz-progress">
          <span className="small muted">Last step</span>
          <div className="quiz-bar" aria-hidden="true"><span style={{ width: '100%' }} /></div>
        </div>
        <fieldset className="quiz-question">
          <legend>
            <h1 ref={headingRef} tabIndex={-1}>Are any of these must-haves?</h1>
          </legend>
          <p className="muted">
            We'll treat these as deal-breakers and rank breeds that miss them much lower. Leave them all unchecked if
            you're flexible.
          </p>
          {candidates.length === 0 && <p>You said you're flexible on everything, so there's nothing to mark.</p>}
          <div className="quiz-options">
            {candidates.map((c) => {
              const on = answers.must?.includes(c.id);
              return (
                <label key={c.id} className={`quiz-option quiz-check${on ? ' selected' : ''}`}>
                  <input type="checkbox" checked={Boolean(on)} onChange={() => toggleMust(c.id)} />
                  <span className="quiz-option-label">{c.label.charAt(0).toUpperCase() + c.label.slice(1)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="quiz-nav">
          <button className="btn btn-quiet" onClick={() => setStep(total - 1)}>Back</button>
          <button className="btn btn-primary" onClick={() => finish(answers)}>See my matches</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-narrow quiz">
      <div className="quiz-progress">
        <span className="small muted">Question {step + 1} of {total}</span>
        <div className="quiz-bar" aria-hidden="true">
          <span style={{ width: `${((step + 1) / (total + 1)) * 100}%` }} />
        </div>
      </div>

      <fieldset className="quiz-question" key={question.id}>
        <legend>
          <h1 ref={headingRef} tabIndex={-1}>{question.question}</h1>
        </legend>
        <div className="quiz-options">
          {question.options.map((o) => (
            <label key={o.value} className={`quiz-option${selected === o.value ? ' selected' : ''}`}>
              <input
                type="radio"
                name={question.id}
                value={o.value}
                checked={selected === o.value}
                onChange={() => choose(o.value)}
              />
              <span className="quiz-option-label">{o.label}</span>
              {o.hint && <span className="quiz-option-hint">{o.hint}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="quiz-nav">
        <button className="btn btn-quiet" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
          Back
        </button>
        {selected && (
          <button className="btn btn-secondary" onClick={goNext}>Next question</button>
        )}
      </div>
    </div>
  );
}
