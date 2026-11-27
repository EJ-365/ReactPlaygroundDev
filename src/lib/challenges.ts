import { dayKey } from './activity'

export type Challenge = { id: string; title: string; detail: string; level: 'Easy' | 'Medium' | 'Hard' }

export const CHALLENGES: Challenge[] = [
  { id: 'counter', level: 'Easy', title: 'Build a counter', detail: 'A number with + and − buttons. Bonus: stop it from going below zero.' },
  { id: 'toggle', level: 'Easy', title: 'Dark mode toggle', detail: 'A button that switches the page between light and dark colors.' },
  { id: 'fizzbuzz', level: 'Easy', title: 'FizzBuzz', detail: 'Log 1 to 100, but Fizz for multiples of 3, Buzz for 5, and FizzBuzz for both.' },
  { id: 'reverse', level: 'Easy', title: 'Reverse a string', detail: 'Write a function that reverses text, then one that checks if a word is a palindrome.' },
  { id: 'char-count', level: 'Easy', title: 'Character counter', detail: 'A text box that shows how many characters and words you typed, live.' },
  { id: 'clock', level: 'Easy', title: 'Live clock', detail: 'Show the current time and update it every second.' },
  { id: 'color', level: 'Easy', title: 'Random color', detail: 'A button that gives the page a random background color and shows its hex code.' },
  { id: 'temp', level: 'Easy', title: 'Temperature converter', detail: 'Two inputs, Celsius and Fahrenheit, that update each other as you type.' },
  { id: 'todo', level: 'Medium', title: 'Todo list', detail: 'Add, check off and delete items. Bonus: keep them in localStorage.' },
  { id: 'tip', level: 'Medium', title: 'Tip calculator', detail: 'Bill, tip percent and people. Show the tip and the amount per person.' },
  { id: 'quiz', level: 'Medium', title: 'Tiny quiz', detail: 'Three multiple-choice questions, one at a time, with a score at the end.' },
  { id: 'stopwatch', level: 'Medium', title: 'Stopwatch', detail: 'Start, stop, reset and lap buttons, with times to the hundredth of a second.' },
  { id: 'tabs', level: 'Medium', title: 'Tabs component', detail: 'Three tabs that switch the content below them. Use the arrow keys too.' },
  { id: 'accordion', level: 'Medium', title: 'FAQ accordion', detail: 'Questions that open to show their answer. Only one open at a time.' },
  { id: 'search', level: 'Medium', title: 'Live search filter', detail: 'A list of 20 names and an input that filters them as you type.' },
  { id: 'password', level: 'Medium', title: 'Password strength meter', detail: 'Show weak, okay or strong as the user types, with a colored bar.' },
  { id: 'modal', level: 'Medium', title: 'Modal dialog', detail: 'A button that opens a dialog. Close it with a button, Escape, or a click outside.' },
  { id: 'dice', level: 'Medium', title: 'Dice roller', detail: 'Roll two dice with a short animation, and keep a history of the last 10 rolls.' },
  { id: 'pomodoro', level: 'Medium', title: 'Your own timer', detail: 'A countdown you can set, start and pause. Play a sound or flash when done.' },
  { id: 'gallery', level: 'Medium', title: 'Image gallery', detail: 'A grid of thumbnails. Clicking one shows it large, with next and previous buttons.' },
  { id: 'debounce', level: 'Hard', title: 'Write debounce()', detail: 'A function that waits until calls stop for N ms before running. Test it with an input.' },
  { id: 'tic', level: 'Hard', title: 'Tic-tac-toe', detail: 'Two players, a 3×3 board, a winner check and a restart button.' },
  { id: 'memory', level: 'Hard', title: 'Memory card game', detail: 'Flip two cards at a time to find pairs. Count the moves.' },
  { id: 'kanban', level: 'Hard', title: 'Mini kanban', detail: 'Three columns (To do, Doing, Done). Move cards between them.' },
  { id: 'snake', level: 'Hard', title: 'Snake', detail: 'Arrow keys move the snake, food makes it grow, hitting a wall ends the game.' },
  { id: 'markdown', level: 'Hard', title: 'Markdown previewer', detail: 'A textarea on the left and rendered headings, bold and lists on the right.' },
  { id: 'fetch', level: 'Hard', title: 'Fetch and show data', detail: 'Load JSON from https://jsonplaceholder.typicode.com/users and show loading, error and the list.' },
  { id: 'calc', level: 'Hard', title: 'Calculator', detail: 'Digits, + − × ÷, clear and equals. Handle decimals and divide by zero.' },
]

export function todaysChallenge(date = new Date()) {
  const key = dayKey(date)
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return CHALLENGES[hash % CHALLENGES.length]
}
