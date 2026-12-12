/**
 * Matchers for `cy.emailTo(address, matches)`: which of an address's emails a spec means.
 *
 * The demo outbox records the template and the language a send was made in; a live SMTP inbox
 * records neither, only the rendered message. Each matcher therefore says what it does when the
 * email cannot answer, so one spec runs on both profiles.
 *
 * Pure, and outside `tests/support/e2e/` so the unit suite can pin the rules without a browser.
 */
import { mailMentions, type MailedEmail } from './mail-message';

/**
 * Matches the email the backend rendered from one outbox template.
 *
 * An inbox email has no template name, so it matches: the template check falls to the subject
 * everywhere else (`expectMailTemplate`), and a filter that refused every live email would hide
 * the one the spec is waiting for. Pass `liveSubject` whenever the mail is the proof: the inbox may
 * also hold another mail to the same address, and without it that one would match.
 *
 * @param name - the outbox template name, e.g. `orders.order-confirm`
 * @param liveSubject - text the subject carries, used when the email has no template name
 */
export const byTemplate =
    (name: string, liveSubject?: string) =>
    (email: MailedEmail): boolean => {
        if (email.template !== undefined) return email.template === name;
        return liveSubject === undefined || email.subject.includes(liveSubject);
    };

/**
 * Matches the email sent in one language.
 *
 * The demo outbox carries the send's `data.locale`. A live inbox does not, so there the subject
 * stands in: pass `liveSubject` (a fragment of the translated subject) and the email must contain
 * it; without one a live email matches, which is only as strict as the other filters in the spec.
 *
 * @param tag - the language tag, e.g. `it`
 * @param liveSubject - text the subject carries in that language, used when the email has no locale
 */
export const inLocale =
    (tag: string, liveSubject?: string) =>
    (email: MailedEmail): boolean => {
        if (email.locale !== undefined) return email.locale === tag;
        return liveSubject === undefined || email.subject.includes(liveSubject);
    };

/**
 * Matches the email about one record: its subject carries `subject` and it names `reference`.
 *
 * Subject plus reference holds on both profiles and survives a sender or template moving between
 * modules, which a template key would not.
 *
 * @param subject - a fragment of the subject, in the language the mail was sent in
 * @param reference - the record's number or name the mail must mention
 */
export const mailAbout =
    (subject: string, reference: string) =>
    (email: MailedEmail): boolean =>
        email.subject.toLowerCase().includes(subject.toLowerCase()) &&
        mailMentions(email, reference);
