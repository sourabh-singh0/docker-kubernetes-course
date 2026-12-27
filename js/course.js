'use strict';
/* The five parts of the course. Lesson files add their lessons with lesson({...}). */
const PARTS = [
  { paint: 'aqua', title: 'Networking basics', text: 'How computers find each other and talk. Docker and Kubernetes use exactly these ideas, so we start here.' },
  { paint: 'yellow', title: 'Docker', text: 'What a container is, how to build one, and how to run it on your own computer.' },
  { paint: 'orange', title: 'Docker networking', text: 'How containers talk to each other, to your computer and to the internet.' },
  { paint: 'pink', title: 'Kubernetes basics', text: 'The building blocks of a cluster, one at a time: Pods, Deployments, Services, settings and storage.' },
  { paint: 'blue', title: 'Kubernetes in real situations', text: 'Twelve stories from a small online shop. Each one shows a problem, and the Kubernetes tool that solves it.' }
];
const LESSONS = [];
const lesson = l => LESSONS.push(l);
const LABS = {};
