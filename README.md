# Linux exam practice

Learn and practise `grep`, `sed`, `awk`, `sort`, bash and shell scripts in the browser. There is nothing to install and no account: press **Terminal** and a practice terminal opens inside the page.

**Open it: https://linux-exam-gym.vercel.app**

![A question beside the terminal, with a correct answer](docs/question.png)

## What you get

| Part | What it does |
| --- | --- |
| Lessons | 7 topics written for beginners. Every symbol is explained, and every example shows its output and has a Run button |
| 87 questions | Easy, medium and hard. You type a command and it is checked at once |
| Script questions | A small editor that runs your script against several tests |
| Mock exam | 10 questions in 45 minutes, with no hints |
| Weak spots | Collects questions you missed or looked up, so you can redo them |
| Cheat sheet | Searchable help for each command |

The topics are files and permissions, grep and regex, `cut`/`sort`/`uniq`/`tr`, sed, awk, bash one-liners, and bash scripts.

![The sed lesson](docs/lesson.png)

## How to study with it

1. Read the lesson for a topic and press Run on the examples. Change them and see what happens.
2. Do the questions without help. Use Hint if you are stuck, and Show the answer last.
3. Go back to Weak spots the next day.
4. Take a mock exam once you have finished all the topics.

Progress is kept in your browser (localStorage). It does not follow you to another browser or device.

## How answers are checked

Your command runs on two different sets of practice files, and its output is compared with the output of a model answer. Any correct method is accepted, but typing the expected numbers by hand is not.

## Is it a real Linux?

No. It is a bash, sed and awk interpreter written in plain JavaScript, working on files in memory, so nothing you type can harm your computer. The model answers and lesson examples are compared with real bash by the tests below. Rarely used options may be missing.

## Run it yourself

There is no build step. Clone the repository and open `index.html`, or serve the folder:

```bash
git clone https://github.com/Atulpandey1226/linux-exam-gym.git
cd linux-exam-gym
python3 -m http.server 8000   # then open http://localhost:8000
```

## Files

| File | Contents |
| --- | --- |
| `js/core.js` | bash parser and interpreter, file system in memory |
| `js/commands.js` | file, folder, user and permission commands |
| `js/textools.js` | regex, grep, sed, awk, sort and other text tools, bash builtins |
| `js/exercises.js` | practice files, questions and the checker |
| `js/lessons.js` | lessons and the explanation of each answer |
| `js/app.js` | the page: terminal, lessons, mock exam, progress |

## Tests

They need Node.js, bash, sed and awk.

```bash
node check.cjs              # every model answer and lesson example, compared with real bash
node diff.cjs torture.txt   # about 90 harder command lines, compared with real bash
```

`diff.cjs` reports a difference if `bc` or `rev` is not installed. It also reports one `substr` case where awk versions disagree.

## Add a question

Add a line to `js/exercises.js` and an explanation with the same id to `WHY` in `js/lessons.js`, then run `node check.cjs`:

```js
Q('s16', 2, 'Delete the last line of `emp.csv`.', "sed '$d' emp.csv", '$ means the last line.', { need: /\bsed\b/ });
```

The arguments are the id, the level (1 to 3), the question, the model answer, the hint, and options. `need` is a pattern the answer must contain.
