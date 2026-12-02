## Design

The server recommends min(available, defaultQuestionCount, maxQuestionCount). The general page starts an explicit count only from that response. Zero and missing counts disable the action; loading/error do not imply empty content. A 409 caused by concurrent changes triggers a refresh and requires another deliberate click, not automatic resubmission. Certification TrackPage keeps its existing start contract and mock blueprint. Git acceptance does not equal server publication.
