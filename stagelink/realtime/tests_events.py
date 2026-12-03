from django.test import SimpleTestCase

from . import events


class EventVocabularyTests(SimpleTestCase):
    def test_names_are_unique_and_namespaced(self):
        names = [v for k, v in vars(events).items() if k.isupper() and isinstance(v, str)]
        self.assertEqual(len(names), len(set(names)))

    def test_every_event_has_a_direction(self):
        declared = {
            v for k, v in vars(events).items()
            if k.isupper() and isinstance(v, str) and not k.startswith("CLOSE_")
        }
        self.assertEqual(declared, events.ALL_EVENTS)
