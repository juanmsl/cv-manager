import { expect, it } from 'vitest';
import { sameTeam, teamOf } from './signature';

it('reads the team of a Developer ID signature', () => {
  expect(teamOf('Identifier=com.example.app\nTeamIdentifier=ABCDE12345\nSealed Resources version=2')).toBe('ABCDE12345');
});

it('has no team when the app is signed ad hoc', () => {
  expect(teamOf('Signature=adhoc\nTeamIdentifier=not set\n')).toBeNull();
});

it('requires that team in the new version', () => {
  expect(sameTeam('ABCDE12345')).toContain('certificate leaf[subject.OU] = "ABCDE12345"');
});
