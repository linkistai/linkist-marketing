import { TOPICS } from '@/content/topics';
import { CHECK_EMAIL, formRoute, looksLikeEmail } from '@/lib/form-route';

export const runtime = 'nodejs';

/** The contact form. The team can answer straight from the email it becomes. */
export const POST = formRoute('lead', (field) => {
  const name = field('name', 120);
  const email = field('email', 200);
  const topic = field('topic', 40);
  const message = field('message', 4000);
  return {
    wrong: {
      name: !name && 'Please add your name.',
      email: !looksLikeEmail(email) && CHECK_EMAIL,
      topic: !Object.hasOwn(TOPICS, topic) && 'Please choose a topic.',
      message: message.length < 10 && 'Please write a little more.',
    },
    mail: {
      subject: `[linkist website] ${topic}: ${name}`,
      text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
      replyTo: email,
    },
  };
});
