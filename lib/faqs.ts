import type { Faq } from "./blog";
import { site } from "./site";

export const storeFaqs: Faq[] = [
  {
    question: "Are the cards in the photos the exact cards I will receive?",
    answer:
      "Yes. Each card is a one-of-one listing: the photos show the exact card that ships to you. We never use stock images for graded or numbered cards.",
  },
  {
    question: "Which cards do you sell?",
    answer:
      "We sell MLB and NFL cards only. Browse by league and then by team, from the Buffalo Bills to the New York Yankees, and every card we have for that team is listed on its page.",
  },
  {
    question: "How fast do you ship?",
    answer: `Orders ship within ${site.shipping.handlingDays} with tracking. Standard tracked shipping is $${site.shipping.standardRate} and free on orders over $${site.shipping.freeThreshold}. Insured priority shipping is available at checkout.`,
  },
  {
    question: "How are cards packaged?",
    answer:
      "Raw cards ship in a penny sleeve, top loader, and team bag, sandwiched between cardboard in a bubble mailer. Graded slabs ship in bubble wrap inside a rigid box.",
  },
  {
    question: "Are your graded cards authentic?",
    answer:
      "All graded cards are slabbed by PSA, BGS, SGC, or CGC. We list the certification number on every graded card so you can verify it on the grader's website before you buy.",
  },
  {
    question: "What is your return policy?",
    answer: `Returns are accepted within ${site.returns.days} days of delivery for cards in the same condition they shipped in. Graded slabs must be returned with the slab intact. Contact us to start a return.`,
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Checkout is powered by Stripe and accepts all major credit and debit cards, Apple Pay, Google Pay, Link, and other local payment methods where available.",
  },
  {
    question: "Do you buy or trade cards?",
    answer: `Yes. We buy collections and individual high-end cards. Email ${site.email} with photos and a list and we will get back to you within two business days.`,
  },
];
