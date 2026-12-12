import { createStore } from './browserStore';
import { isComplete } from './quiz';

// The visitor's most recent complete quiz answers, kept in this browser.
const store = createStore('pawfect-answers', null);

export const rememberAnswers = (answers) => {
  if (isComplete(answers)) store.set(answers);
};

export const forgetAnswers = () => store.set(null);

export const useMyAnswers = () => store.useValue();
