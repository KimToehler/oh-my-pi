# Trail coach

Hikers keep asking us what to do next on a trail: which turn, whether the weather holds, when to
head back. I want a coach inside the app they can ask.

What I have in mind, in this order, because each part builds on the one before:

1. A coach screen: a chat where the hiker types a question and the coach answers. The answers come
   from the backend's new `/coach` endpoint, which I'll add on the backend side myself.
2. Suggestions: under each answer the coach offers up to three follow-up questions the hiker can tap.
   They live on the coach screen from part 1.
3. Offline answers: the last answers stay readable without signal, with a hint when an answer is
   from earlier. That changes the coach screen's state.
4. Read aloud: a button on each answer that reads it out. Again on the coach screen.

Every part adds strings and screens, so the string catalog and the goldens change each time. The
coach has to pass the device suite like every other screen before it ships.
