import { useEffect, useRef, useState } from 'react';
import { usePageMeta } from '../lib/usePageMeta';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QUESTIONS, answersFromParams, answersToQuery } from '../lib/quiz';
import { rememberAnswers } from '../lib/myAnswers';

export default function Quiz() {
  usePageMeta({ title: 'Dog breed quiz' });
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [answers, setAnswers] = useState(() => answersFromParams(params));
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const advanceTimer = useRef(null);

  const question = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;
  const selected = answers[question.id];

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const finish = (final) => {
    rememberAnswers(final);
    navigate(`/results?${answersToQuery(final)}`);
  };

  const choose = (value) => {
    const next = { ...answers, [question.id]: value };
    setAnswers(next);
    clearTimeout(advanceTimer.current);
    // Move on after a short pause so the choice is visible.
    advanceTimer.current = setTimeout(() => {
      if (isLast) finish(next);
      else setStep((s) => s + 1);
    }, 260);
  };

  return (
    <div className="page page-narrow quiz">
      <div className="quiz-progress">
        <span className="small muted">Question {step + 1} of {QUESTIONS.length}</span>
        <div className="quiz-bar" aria-hidden="true">
          <span style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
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
          <button className="btn btn-secondary" onClick={() => (isLast ? finish(answers) : setStep((s) => s + 1))}>
            {isLast ? 'See my matches' : 'Next question'}
          </button>
        )}
      </div>
    </div>
  );
}
