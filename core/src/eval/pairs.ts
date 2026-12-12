export type Pair = { a: string; b: string; same: boolean };

export const pairs: Pair[] = [
  { a: 'How do I reset my password?', b: 'I forgot my password, what should I do?', same: true },
  { a: 'How do I cancel my order?', b: 'I want to cancel the order I just placed', same: true },
  { a: 'What are your opening hours?', b: 'When are you open?', same: true },
  { a: 'How do I cancel my order?', b: 'How do I cancel my account?', same: false },
  { a: 'How can I update my billing address?', b: 'How can I update my shipping address?', same: false },
  { a: 'What are your opening hours?', b: 'Where is the nearest bus station?', same: false },
    { a: 'How do I change my password?', b: 'I want to set a new password', same: true },
  { a: 'Where can I track my order?', b: 'How do I see where my package is?', same: true },
  { a: 'How do I contact support?', b: 'What is the best way to reach customer service?', same: true },
  { a: 'Can I get a refund?', b: 'How do I get my money back?', same: true },
  { a: 'How do I reset my password?', b: 'How do I reset my username?', same: false },
  { a: 'How do I cancel my order?', b: 'How do I track my order?', same: false },
  { a: 'Can I get a refund?', b: 'Can I get a discount?', same: false },
  { a: 'How do I contact support?', b: 'How do I contact the sales team?', same: false },
];