(function(root){
  'use strict';
  const overrides=[{
    team:'Owasso High School',
    priorId:'nationals:14479046:21:0',
    priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',
    routine:'Traditional',
    division:'Small Varsity Coed',
    provenance:'user-reported',
    reportedAt:'2026-12-06',
    note:'User reports that this 2026 Traditional Finals entrant has moved to Small Varsity Coed. Not regional evidence or official registration.'
  },{
    kind:'identity',segment:'traditional',team:'Houston High School',schoolId:'varsity:54051',
    priorId:'nationals:14479046:21:3',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #54051, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Tate High School',schoolId:'varsity:107154',
    priorId:'nationals:14479046:21:9',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Medium Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #107154, now Medium. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Mount Juliet High School',schoolId:'varsity:79368',
    priorId:'nationals:14479046:21:12',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #79368, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Eaglecrest High School',schoolId:'varsity:30101',
    priorId:'nationals:14479046:21:14',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Medium Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #30101, now Medium. This applies only to the Traditional prior division, not Game Day.'
  },{
    kind:'identity',segment:'traditional',team:'Hamilton SE High School',schoolId:'varsity:49755',
    priorId:'nationals:14479046:21:16',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Large Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #49755, now Large. Planning identity/category confirmation, not official registration or school enrollment evidence.'
  },{
    kind:'identity',segment:'traditional',team:'Oak Ridge High School',schoolId:'varsity:76812',
    priorId:'nationals:14479046:9:0',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Medium Varsity D1',routine:'Traditional',division:'Small Varsity Division I',
    classification:'DI',provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical entrant is Varsity #76812 and explicitly reports Small DI. DI is a manual planning classification; the regional source says Small Varsity, not DI. Not official enrollment or registration certification.'
  },{
    kind:'identity',segment:'traditional',team:'Arapahoe High School',schoolId:'varsity:11802',
    priorId:'nationals:14479046:26:12',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #11802. Current regional Small Division I labels remain the source of DI; the prior Traditional record is Prelims, not Finals.'
  },{
    kind:'identity',segment:'traditional',team:'Canyon High School',schoolId:'varsity:22496',
    priorId:'nationals:14479046:10:9',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Medium Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #22496. Current Small size is observed; DI/DII remains unknown. Prior Traditional Semi-Finals must not be used as a Finals fallback.'
  },{
    kind:'identity',segment:'traditional',team:'Cardinal Gibbons High School',schoolId:'varsity:22785',
    priorId:'nationals:14479046:23:22',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #22785. Current DI/DII remains unknown. The retained prior Semi-Finals/Prelims are not Finals scores.'
  },{
    kind:'identity',segment:'traditional',team:'Carmel High School',schoolId:'varsity:19362',
    priorId:'nationals:14479046:25:10',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1',routine:'Traditional',division:'Small Varsity',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Traditional entrant is Varsity #19362. Current DI/DII remains unknown. The retained prior Traditional Prelims are not Finals scores.'
  },{
    kind:'identity',segment:'gameday',team:'Clarksville High School',schoolId:'varsity:20749',
    priorId:'nationals:14479046:31:15',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Small Varsity D1 Game Day',routine:'Game Day',division:'Small Varsity Game Day',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Game Day entrant is Varsity #20749. Current Game Day Division I labels remain regional evidence; this does not confirm a Traditional identity or registration.'
  },{
    kind:'identity',segment:'gameday',team:'Eastern High School',schoolId:'varsity:38278',
    priorId:'nationals:14479046:5:13',priorSource:'https://tv.varsity.com/events/14479046/results/?resultId=36965',
    priorDivision:'Large Varsity D1 Game Day',routine:'Game Day',division:'Small Varsity Game Day',
    provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this historical Game Day entrant is Varsity #38278. Current Small Division I Game Day is regional evidence; the Traditional championship identity is not manually confirmed by this override.'
  },{
    kind:'identity',segment:'states',team:'Thomas Jefferson High School',schoolId:'varsity:119054',
    priorId:'piaa:3A Small Varsity:6',priorSource:'https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1',
    priorDivision:'3A Small Varsity',routine:'Traditional',division:'3A Small Varsity',
    classification:'3A',provenance:'user-confirmed',reportedAt:'2026-12-06',
    note:'User confirms this PIAA entrant is Varsity #119054 and reports current PIAA 3A. User-provided planning class, not an official PIAA citation. Regional UCA DII remains separate and unchanged.'
  }].map(Object.freeze);

  // Reviewed decisions are separate from refreshed observations and the fixed historical audit.
  overrides.push(...[
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      14
    ],
    "segment": "traditional",
    "team": "Douglas County High School",
    "schoolId": "varsity:29656",
    "priorId": "nationals:14479046:1:8",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:1:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Douglas County High School",
        "division": "Large Varsity D1"
      },
      {
        "id": "nationals:14479046:2:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Douglas County High School",
        "division": "Large Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      15
    ],
    "segment": "traditional",
    "team": "Eastern High School",
    "schoolId": "varsity:38278",
    "priorId": "nationals:14479046:21:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Eastern High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:28:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Eastern High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      16
    ],
    "segment": "traditional",
    "team": "Collierville High School",
    "schoolId": "varsity:24544",
    "priorId": "nationals:14479046:22:19",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:19",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Collierville High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Collierville High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      17
    ],
    "segment": "traditional",
    "team": "Crestview High School",
    "schoolId": "varsity:21780",
    "priorId": "nationals:14479046:29:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:29:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Crestview High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      18
    ],
    "segment": "gameday",
    "team": "Floyd Central High School",
    "schoolId": "varsity:36229",
    "priorId": "nationals:14479046:6:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:6:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Floyd Central High School",
        "division": "Large Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      19
    ],
    "segment": "gameday",
    "team": "Hamilton High School",
    "schoolId": "varsity:49723",
    "priorId": "nationals:14479046:18:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:18:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hamilton High School",
        "division": "Medium Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      20
    ],
    "segment": "gameday",
    "team": "Foothill High School",
    "schoolId": "varsity:36409",
    "priorId": "nationals:14479046:32:8",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:32:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Foothill High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      21
    ],
    "segment": "states",
    "team": "Forest Hills High School",
    "schoolId": "varsity:31799",
    "priorId": "piaa:2A Small Varsity:2",
    "priorSource": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
    "priorDivision": "2A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:2A Small Varsity:2",
        "source": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
        "team": "Forest Hills High School",
        "division": "2A Small Varsity"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      22
    ],
    "segment": "states",
    "team": "Hampton High School",
    "schoolId": "varsity:45195",
    "priorId": "piaa:2A Small Varsity:6",
    "priorSource": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
    "priorDivision": "2A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:2A Small Varsity:6",
        "source": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
        "team": "Hampton High School",
        "division": "2A Small Varsity"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      23
    ],
    "segment": "states",
    "team": "Hickory High School",
    "schoolId": "varsity:57120",
    "priorId": "piaa:2A Large Varsity:3",
    "priorSource": "https://www.piaa.org/assets/web/documents/2A%20LARGE%20FINALS%20PIAA%202026.pdf#page=1",
    "priorDivision": "2A Large Varsity",
    "priorRows": [
      {
        "id": "piaa:2A Large Varsity:3",
        "source": "https://www.piaa.org/assets/web/documents/2A%20LARGE%20FINALS%20PIAA%202026.pdf#page=1",
        "team": "Hickory High School",
        "division": "2A Large Varsity"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      24
    ],
    "segment": "traditional",
    "team": "El Dorado High School",
    "schoolId": "varsity:30797",
    "priorId": "nationals:14479046:13:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:13:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "El Dorado High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      25
    ],
    "segment": "traditional",
    "team": "Enterprise High School",
    "schoolId": "varsity:30931",
    "priorId": "nationals:14479046:22:22",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:22",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Enterprise High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Enterprise High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      26
    ],
    "segment": "traditional",
    "team": "Floyd Central High School",
    "schoolId": "varsity:36229",
    "priorId": "nationals:14479046:28:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Floyd Central High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      27
    ],
    "segment": "traditional",
    "team": "Fossil Ridge High School",
    "schoolId": "varsity:43247",
    "priorId": "nationals:14479046:27:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Fossil Ridge High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      28
    ],
    "segment": "traditional",
    "team": "Grandview High School",
    "schoolId": "varsity:49004",
    "priorId": "nationals:14479046:25:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:25:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Grandview High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      29
    ],
    "segment": "traditional",
    "team": "Greenwood High School",
    "schoolId": "varsity:44822",
    "priorId": "nationals:14479046:11:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:11:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Greenwood High School",
        "division": "Medium Varsity D1"
      },
      {
        "id": "nationals:14479046:14:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Greenwood High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      30
    ],
    "segment": "traditional",
    "team": "Highland High School",
    "schoolId": "varsity:53570",
    "priorId": "nationals:14479046:15:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:15:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Highland High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      31
    ],
    "segment": "traditional",
    "team": "Hillsborough High School",
    "schoolId": "varsity:53979",
    "priorId": "nationals:14479046:24:18",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:18",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hillsborough High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      32
    ],
    "segment": "gameday",
    "team": "Southern Regional High School",
    "schoolId": "varsity:105376",
    "priorId": "nationals:14479046:33:9",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:33:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Southern Regional High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      33
    ],
    "segment": "gameday",
    "team": "Zionsville Community High School",
    "schoolId": "varsity:133431",
    "priorId": "nationals:14479046:32:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:32:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Zionsville Community High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      34
    ],
    "segment": "traditional",
    "team": "Freedom High School",
    "schoolId": "varsity:40253",
    "priorId": "nationals:14479046:24:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Freedom High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      35
    ],
    "segment": "traditional",
    "team": "La Serna High School",
    "schoolId": "varsity:59693",
    "priorId": "nationals:14479046:27:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "La Serna High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      36
    ],
    "segment": "traditional",
    "team": "Lennard High School",
    "schoolId": "varsity:60682",
    "priorId": "nationals:14479046:14:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:14:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Lennard High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      37
    ],
    "segment": "traditional",
    "team": "Manalapan High School",
    "schoolId": "varsity:73270",
    "priorId": "nationals:14479046:25:15",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:25:15",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Manalapan High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      38
    ],
    "segment": "traditional",
    "team": "Mountain View High School",
    "schoolId": "varsity:75230",
    "priorId": "nationals:14479046:1:6",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:1:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain View High School",
        "division": "Large Varsity D1"
      },
      {
        "id": "nationals:14479046:2:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain View High School",
        "division": "Large Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      39
    ],
    "segment": "gameday",
    "team": "Legacy High School",
    "schoolId": "varsity:65002",
    "priorId": "nationals:14479046:34:9",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:34:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Legacy High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      40
    ],
    "segment": "gameday",
    "team": "Mountain Vista High School",
    "schoolId": "varsity:75284",
    "priorId": "nationals:14479046:30:2",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain Vista High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:31:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain Vista High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain Vista High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      41
    ],
    "segment": "gameday",
    "team": "Oak Grove High School",
    "schoolId": "varsity:76648",
    "priorId": "nationals:14479046:16:0",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:16:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oak Grove High School",
        "division": "Medium Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:18:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oak Grove High School",
        "division": "Medium Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      42
    ],
    "segment": "gameday",
    "team": "Tate High School",
    "schoolId": "varsity:107154",
    "priorId": "nationals:14479046:31:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:31:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Tate High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:32:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Tate High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      43
    ],
    "segment": "states",
    "team": "Richland High School",
    "schoolId": "varsity:98870",
    "priorId": "piaa:2A Small Varsity:1",
    "priorSource": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
    "priorDivision": "2A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:2A Small Varsity:1",
        "source": "https://www.piaa.org/assets/web/documents/2A%20SMALL%20FINALS%20PIAA%202026.pdf#page=1",
        "team": "Richland High School",
        "division": "2A Small Varsity"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the match and explicitly reports current PIAA 2A; user-provided, not official verification."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      44
    ],
    "segment": "traditional",
    "team": "Baker County High School",
    "schoolId": "varsity:12630",
    "priorId": "nationals:14479050:23:11",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:23:11",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Baker County High School",
        "division": "Small Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      45
    ],
    "segment": "traditional",
    "team": "Cedar Grove High School",
    "schoolId": "varsity:26446",
    "priorId": "nationals:14479050:2:5",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Large Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:2:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Cedar Grove High School",
        "division": "Large Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      46
    ],
    "segment": "traditional",
    "team": "Central Bucks West High School",
    "schoolId": "varsity:23256",
    "priorId": "nationals:14479046:8:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1 Intermediate",
    "priorRows": [
      {
        "id": "nationals:14479046:8:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Central Bucks West High School",
        "division": "Large Varsity D1 Intermediate"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      47
    ],
    "segment": "traditional",
    "team": "Dallastown High School",
    "schoolId": "varsity:25348",
    "priorId": "nationals:14479046:23:24",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:24",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Dallastown High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:28:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Dallastown High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      48
    ],
    "segment": "traditional",
    "team": "Doral Academy Charter Prep",
    "schoolId": "varsity:29519",
    "priorId": "nationals:14479046:23:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Doral Academy Charter Prep",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Doral Academy Charter Prep",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      49
    ],
    "segment": "traditional",
    "team": "Independence High School",
    "schoolId": "varsity:58107",
    "priorId": "nationals:14479046:23:25",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:25",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Independence High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Independence High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      50
    ],
    "segment": "gameday",
    "team": "Baker High School",
    "schoolId": "varsity:12651",
    "priorId": "nationals:14479046:31:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:31:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Baker High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Baker High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      51
    ],
    "segment": "gameday",
    "team": "Crestview High School",
    "schoolId": "varsity:21780",
    "priorId": "nationals:14479046:34:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:34:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Crestview High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      52
    ],
    "segment": "gameday",
    "team": "Crown Point High School",
    "schoolId": "varsity:17480",
    "priorId": "nationals:14479046:30:3",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Crown Point High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:31:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Crown Point High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Crown Point High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      53
    ],
    "segment": "gameday",
    "team": "Fossil Ridge High School",
    "schoolId": "varsity:43247",
    "priorId": "nationals:14479046:30:1",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Fossil Ridge High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:33:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Fossil Ridge High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      54
    ],
    "segment": "traditional",
    "team": "Hamilton High School",
    "schoolId": "varsity:49717",
    "priorId": "nationals:14479046:24:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hamilton High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      55
    ],
    "segment": "traditional",
    "team": "Hendersonville High School",
    "schoolId": "varsity:45662",
    "priorId": "nationals:14479046:21:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:22:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      56
    ],
    "segment": "traditional",
    "team": "Indian Trail High School",
    "schoolId": "varsity:58224",
    "priorId": "nationals:14479046:8:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
    "priorDivision": "Small Varsity Coed D1",
    "priorRows": [
      {
        "id": "nationals:14479046:8:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Indian Trail High School",
        "division": "Small Varsity Coed D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      57
    ],
    "segment": "traditional",
    "team": "Jefferson High School",
    "schoolId": "varsity:55181",
    "priorId": "nationals:14479046:21:2",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Jefferson High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:22:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Jefferson High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Jefferson High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      58
    ],
    "segment": "traditional",
    "team": "Menomonee Falls High School",
    "schoolId": "varsity:73969",
    "priorId": "nationals:14479050:12:11",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Medium Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:12:11",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Menomonee Falls High School",
        "division": "Medium Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      59
    ],
    "segment": "traditional",
    "team": "Mount Lebanon High School",
    "schoolId": "varsity:79382",
    "priorId": "nationals:14479046:26:17",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:26:17",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mount Lebanon High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      60
    ],
    "segment": "traditional",
    "team": "Mountain Vista High School",
    "schoolId": "varsity:75284",
    "priorId": "nationals:14479046:22:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain Vista High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mountain Vista High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      61
    ],
    "segment": "traditional",
    "team": "Nazareth Area High School",
    "schoolId": "varsity:83176",
    "priorId": "nationals:14479046:27:18",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:18",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Nazareth Area High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      62
    ],
    "segment": "traditional",
    "team": "Northampton High School",
    "schoolId": "varsity:87267",
    "priorId": "nationals:14479046:24:17",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:17",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Northampton High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      63
    ],
    "segment": "gameday",
    "team": "Regis Jesuit High School",
    "schoolId": "varsity:101965",
    "priorId": "nationals:14479046:30:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Regis Jesuit High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:31:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Regis Jesuit High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:32:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Regis Jesuit High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      64
    ],
    "segment": "traditional",
    "team": "Liberty Christian Academy",
    "schoolId": "varsity:71923",
    "priorId": "nationals:14479050:8:7",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36951",
    "priorDivision": "Small Varsity Coed DII",
    "priorRows": [
      {
        "id": "nationals:14479050:8:7",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36951",
        "team": "Liberty Christian Academy",
        "division": "Small Varsity Coed DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      65
    ],
    "segment": "traditional",
    "team": "Madison Central High School",
    "schoolId": "varsity:61792",
    "priorId": "nationals:14479046:25:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:25:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Madison Central High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      66
    ],
    "segment": "traditional",
    "team": "Madison High School",
    "schoolId": "varsity:61881",
    "priorId": "nationals:14479046:29:15",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:29:15",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Madison High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      67,
      151
    ],
    "segment": "traditional",
    "team": "Oak Grove High School",
    "schoolId": "varsity:76648",
    "priorId": "nationals:14479046:21:1",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oak Grove High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:26:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oak Grove High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      68
    ],
    "segment": "traditional",
    "team": "Oak Hills High School",
    "schoolId": "varsity:76724",
    "priorId": "nationals:14479046:27:17",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:17",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oak Hills High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      69
    ],
    "segment": "traditional",
    "team": "Ocean Springs High School",
    "schoolId": "varsity:87828",
    "priorId": "nationals:14479046:27:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Ocean Springs High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      70
    ],
    "segment": "traditional",
    "team": "Our Lady Of Lourdes Academy",
    "schoolId": "varsity:88190",
    "priorId": "nationals:14479050:18:21",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:18:21",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Our Lady Of Lourdes Academy",
        "division": "Small Varsity DII"
      },
      {
        "id": "nationals:14479050:20:4",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Our Lady Of Lourdes Academy",
        "division": "Small Varsity DII"
      },
      {
        "id": "nationals:14479050:24:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Our Lady Of Lourdes Academy",
        "division": "Small Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      71
    ],
    "segment": "traditional",
    "team": "Pasco High School",
    "schoolId": "varsity:77885",
    "priorId": "nationals:14479046:28:17",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:17",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Pasco High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      72
    ],
    "segment": "traditional",
    "team": "Paul Laurence Dunbar School",
    "schoolId": "varsity:88800",
    "priorId": "nationals:14479046:23:20",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:20",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Paul Laurence Dunbar School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Paul Laurence Dunbar School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      73
    ],
    "segment": "traditional",
    "team": "Pine-Richland High School",
    "schoolId": "varsity:89413",
    "priorId": "nationals:14479046:28:9",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Pine-Richland High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      74
    ],
    "segment": "traditional",
    "team": "Ravenwood High School",
    "schoolId": "varsity:94917",
    "priorId": "nationals:14479046:9:6",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:9:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Ravenwood High School",
        "division": "Medium Varsity D1"
      },
      {
        "id": "nationals:14479046:12:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Ravenwood High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      75
    ],
    "segment": "traditional",
    "team": "Regis Jesuit High School",
    "schoolId": "varsity:101965",
    "priorId": "nationals:14479046:27:12",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:12",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Regis Jesuit High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      76
    ],
    "segment": "gameday",
    "team": "Carson High School",
    "schoolId": "varsity:19684",
    "priorId": "nationals:14479050:27:19",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:27:19",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Carson High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      77
    ],
    "segment": "gameday",
    "team": "Hope Christian High School",
    "schoolId": "varsity:57395",
    "priorId": "nationals:14479050:29:18",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:29:18",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Hope Christian High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      78
    ],
    "segment": "gameday",
    "team": "Indian Trail High School",
    "schoolId": "varsity:58224",
    "priorId": "nationals:14479046:12:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
    "priorDivision": "Small Varsity Coed D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:12:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Indian Trail High School",
        "division": "Small Varsity Coed D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      79
    ],
    "segment": "gameday",
    "team": "Jefferson High School",
    "schoolId": "varsity:55181",
    "priorId": "nationals:14479046:30:0",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Jefferson High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Jefferson High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      80
    ],
    "segment": "gameday",
    "team": "Kings High School",
    "schoolId": "varsity:56172",
    "priorId": "nationals:14479046:41:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36967",
    "priorDivision": "Varsity Non Building D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:41:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36967",
        "team": "Kings High School",
        "division": "Varsity Non Building D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      81
    ],
    "segment": "gameday",
    "team": "Lewisburg High School",
    "schoolId": "varsity:60942",
    "priorId": "nationals:14479050:25:13",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:25:13",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Lewisburg High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:26:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Lewisburg High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:29:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Lewisburg High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      82
    ],
    "segment": "gameday",
    "team": "Madison High School",
    "schoolId": "varsity:61881",
    "priorId": "nationals:14479046:20:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:20:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Madison High School",
        "division": "Medium Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      83
    ],
    "segment": "gameday",
    "team": "Menomonee Falls High School",
    "schoolId": "varsity:73969",
    "priorId": "nationals:14479050:25:16",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:25:16",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Menomonee Falls High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:26:6",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Menomonee Falls High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:29:9",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Menomonee Falls High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      84
    ],
    "segment": "traditional",
    "team": "Saint Joseph High School",
    "schoolId": "varsity:96232",
    "priorId": "nationals:14479050:18:5",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:18:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Saint Joseph High School",
        "division": "Small Varsity DII"
      },
      {
        "id": "nationals:14479050:20:2",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Saint Joseph High School",
        "division": "Small Varsity DII"
      },
      {
        "id": "nationals:14479050:23:2",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Saint Joseph High School",
        "division": "Small Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      85
    ],
    "segment": "traditional",
    "team": "Springfield High School",
    "schoolId": "varsity:110035",
    "priorId": "nationals:14479046:21:23",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:23",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Springfield High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:22:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Springfield High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Springfield High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      86
    ],
    "segment": "traditional",
    "team": "Tupelo High School",
    "schoolId": "varsity:108761",
    "priorId": "nationals:14479046:6:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
    "priorDivision": "Small Varsity Coed D1",
    "priorRows": [
      {
        "id": "nationals:14479046:6:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Tupelo High School",
        "division": "Small Varsity Coed D1"
      },
      {
        "id": "nationals:14479046:7:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Tupelo High School",
        "division": "Small Varsity Coed D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      87
    ],
    "segment": "traditional",
    "team": "Waukesha West High School",
    "schoolId": "varsity:128828",
    "priorId": "nationals:14479050:23:14",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:23:14",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Waukesha West High School",
        "division": "Small Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      88
    ],
    "segment": "traditional",
    "team": "Westfield High School",
    "schoolId": "varsity:125969",
    "priorId": "nationals:14479046:23:26",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:26",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Westfield High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:28:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Westfield High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      89
    ],
    "segment": "traditional",
    "team": "Williams Field High School",
    "schoolId": "varsity:129937",
    "priorId": "nationals:14479046:22:12",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:12",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Williams Field High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Williams Field High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      90
    ],
    "segment": "gameday",
    "team": "Randolph High School",
    "schoolId": "varsity:94728",
    "priorId": "nationals:14479050:14:18",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Medium Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:14:18",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Randolph High School",
        "division": "Medium Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:17:6",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Randolph High School",
        "division": "Medium Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      91
    ],
    "segment": "gameday",
    "team": "Spring Hill High School",
    "schoolId": "varsity:109876",
    "priorId": "nationals:14479050:25:17",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:25:17",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Spring Hill High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:26:8",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Spring Hill High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:27:2",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Spring Hill High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      92
    ],
    "segment": "gameday",
    "team": "St Louis Catholic High School",
    "schoolId": "varsity:113873",
    "priorId": "nationals:14479050:26:21",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII Game Day",
    "priorRows": [
      {
        "id": "nationals:14479050:26:21",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "St Louis Catholic High School",
        "division": "Small Varsity DII Game Day"
      },
      {
        "id": "nationals:14479050:27:9",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "St Louis Catholic High School",
        "division": "Small Varsity DII Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      93
    ],
    "segment": "gameday",
    "team": "Summit High School",
    "schoolId": "varsity:118019",
    "priorId": "nationals:14479046:4:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
    "priorDivision": "Large Varsity Coed D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:4:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Summit High School",
        "division": "Large Varsity Coed D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      94,
      152
    ],
    "segment": "gameday",
    "team": "Chaparral High School",
    "schoolId": "varsity:26753",
    "priorId": "nationals:14479046:31:5",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:31:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chaparral High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chaparral High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:30:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chaparral High School (AZ)",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the school identity match only; unspecified or multiple current Game Day categories remain unresolved, as do unknown classes."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      95
    ],
    "segment": "gameday",
    "team": "Hendersonville High School",
    "schoolId": "varsity:45662",
    "priorId": "nationals:14479046:3:5",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:3:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Large Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:4:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Large Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:5:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hendersonville High School",
        "division": "Large Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the school identity match only; unspecified or multiple current Game Day categories remain unresolved, as do unknown classes."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      96
    ],
    "segment": "gameday",
    "team": "Sycamore High School",
    "schoolId": "varsity:111360",
    "priorId": "nationals:14479046:40:6",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36967",
    "priorDivision": "Varsity Non Building D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:40:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36967",
        "team": "Sycamore High School",
        "division": "Varsity Non Building D1 Game Day"
      },
      {
        "id": "nationals:14479046:41:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36967",
        "team": "Sycamore High School",
        "division": "Varsity Non Building D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; regional Traditional DI evidence is not an official Game Day registration."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      97
    ],
    "segment": "gameday",
    "team": "Williams Field High School",
    "schoolId": "varsity:129937",
    "priorId": "nationals:14479046:30:5",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Williams Field High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:32:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Williams Field High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms the proposed championship/current program match; regional Traditional DI evidence is not an official Game Day registration."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      98
    ],
    "segment": "traditional",
    "team": "Westosha Central High School",
    "schoolId": "varsity:126235",
    "priorId": "nationals:14479050:19:12",
    "priorSource": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
    "priorDivision": "Small Varsity DII",
    "priorRows": [
      {
        "id": "nationals:14479050:19:12",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Westosha Central High School",
        "division": "Small Varsity DII"
      },
      {
        "id": "nationals:14479050:22:5",
        "source": "https://tv.varsity.com/events/14479050/results/?resultId=36950",
        "team": "Westosha Central High School",
        "division": "Small Varsity DII"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User confirms Westosha Central 2026 Nationals DII semi-finals match; Central LA and MO records are not included. Current DI/DII remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      99
    ],
    "segment": "traditional",
    "team": "Franklin High School",
    "schoolId": "varsity:39955",
    "priorId": "nationals:14479046:22:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Franklin High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:26:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Franklin High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected WI rather than TN; current DI/DII remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      100
    ],
    "segment": "traditional",
    "team": "Franklin High School",
    "schoolId": "varsity:39962",
    "priorId": "nationals:14479046:23:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Franklin High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Franklin High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected TN rather than WI; current DI/DII remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      101
    ],
    "segment": "traditional",
    "team": "Chiles High School",
    "schoolId": "varsity:16314",
    "priorId": "nationals:14479046:13:0",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
    "priorDivision": "Varsity Coed D1 Intermediate",
    "priorRows": [
      {
        "id": "nationals:14479046:13:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Chiles High School",
        "division": "Varsity Coed D1 Intermediate"
      },
      {
        "id": "nationals:14479046:14:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36966",
        "team": "Chiles High School",
        "division": "Varsity Coed D1 Intermediate"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected Coed Intermediate DI, not Small DI; current DI/DII remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      102
    ],
    "segment": "traditional",
    "team": "Chiles High School",
    "schoolId": "varsity:16315",
    "priorId": "nationals:14479046:22:20",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:20",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chiles High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chiles High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected Small DI, not Coed Intermediate DI; current DI/DII remains unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      103
    ],
    "segment": "traditional",
    "team": "Central High School",
    "schoolId": "varsity:19887",
    "priorId": "nationals:14479046:9:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:9:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Central High School",
        "division": "Medium Varsity D1"
      },
      {
        "id": "nationals:14479046:11:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Central High School",
        "division": "Medium Varsity D1"
      },
      {
        "id": "nationals:14479046:14:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Central High School",
        "division": "Medium Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected LA, not MO; current DI/DII unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      104
    ],
    "segment": "traditional",
    "team": "Chaparral High School",
    "schoolId": "varsity:26753",
    "priorId": "nationals:14479046:22:18",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:18",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chaparral High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:26:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Chaparral High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected AZ Small DI, not Medium DI; multiple current category evidence remains review."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      105
    ],
    "segment": "traditional",
    "team": "Hernando High School",
    "schoolId": "varsity:56912",
    "priorId": "nationals:14479046:22:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hernando High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Hernando High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected Small DI, not Small Coed DII; current DI/DII unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      106
    ],
    "segment": "traditional",
    "team": "Lafayette High School",
    "schoolId": "varsity:67756",
    "priorId": "nationals:14479046:2:20",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Large Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:2:20",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Lafayette High School",
        "division": "Large Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected MO, not KY; current DI/DII unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      107
    ],
    "segment": "traditional",
    "team": "Lafayette High School",
    "schoolId": "varsity:67757",
    "priorId": "nationals:14479046:26:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:26:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Lafayette High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected KY, not MO; current DI/DII unknown."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      108
    ],
    "segment": "traditional",
    "team": "Legacy High School",
    "schoolId": "varsity:65002",
    "priorId": "nationals:14479046:22:24",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:24",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Legacy High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:26:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Legacy High School",
        "division": "Small Varsity D1"
      }
    ],
    "routine": "Traditional",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected Colorado Small DI, not Large DI Intermediate."
  },
  {
    "kind": "identity",
    "identityOnly": true,
    "reviewNumbers": [
      109
    ],
    "segment": "gameday",
    "team": "Bowie High School",
    "schoolId": "varsity:13902",
    "priorId": "nationals:14479046:16:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Medium Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:16:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bowie High School",
        "division": "Medium Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:18:8",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bowie High School",
        "division": "Medium Varsity D1 Game Day"
      }
    ],
    "routine": "Game Day",
    "division": "Historical/program identity confirmed",
    "provenance": "user-confirmed",
    "reportedAt": "2026-12-06",
    "note": "User explicitly selected TX, not MD; current DI/DII remains unknown."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      110
    ],
    "segment": "traditional",
    "schoolId": "varsity:6079",
    "team": "Bay Port High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      111
    ],
    "segment": "traditional",
    "schoolId": "varsity:14105",
    "team": "Braden River High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      112
    ],
    "segment": "traditional",
    "schoolId": "varsity:10484",
    "team": "Brandon High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      113
    ],
    "segment": "traditional",
    "schoolId": "varsity:7172",
    "team": "Briarcrest Christian School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      114
    ],
    "segment": "traditional",
    "schoolId": "varsity:69217",
    "team": "Lowell High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      115
    ],
    "segment": "traditional",
    "schoolId": "varsity:74130",
    "team": "Merion Mercy High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      116
    ],
    "segment": "traditional",
    "schoolId": "varsity:63177",
    "team": "Millbrook High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      117
    ],
    "segment": "traditional",
    "schoolId": "varsity:82785",
    "team": "Mosley High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      118
    ],
    "segment": "traditional",
    "schoolId": "varsity:86282",
    "team": "Muskego High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      119
    ],
    "segment": "traditional",
    "schoolId": "varsity:83086",
    "team": "Nature Coast Tech High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      120
    ],
    "segment": "traditional",
    "schoolId": "varsity:106134",
    "team": "St Thomas Aquinas High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      121
    ],
    "segment": "traditional",
    "schoolId": "varsity:107037",
    "team": "Tampa Catholic High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      122
    ],
    "segment": "traditional",
    "schoolId": "varsity:125206",
    "team": "Wakefield High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      123
    ],
    "segment": "traditional",
    "schoolId": "varsity:122834",
    "team": "Wiregrass Ranch High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      124
    ],
    "segment": "gameday",
    "schoolId": "varsity:57",
    "team": "ALA Vistancia",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      125
    ],
    "segment": "gameday",
    "schoolId": "varsity:842",
    "team": "Appleton North High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      126
    ],
    "segment": "gameday",
    "schoolId": "varsity:11888",
    "team": "Archbishop Carroll School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      127
    ],
    "segment": "gameday",
    "schoolId": "varsity:3023",
    "team": "Brookfield East High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      128
    ],
    "segment": "gameday",
    "schoolId": "varsity:3595",
    "team": "Calvary Baptist Church DBA",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      129
    ],
    "segment": "gameday",
    "schoolId": "varsity:30063",
    "team": "Eagle Mountain HS",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      130
    ],
    "segment": "gameday",
    "schoolId": "varsity:72477",
    "team": "Long Creek High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      131
    ],
    "segment": "gameday",
    "schoolId": "varsity:75596",
    "team": "Murphy High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      132
    ],
    "segment": "gameday",
    "schoolId": "varsity:80929",
    "team": "Notre Dame High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      133
    ],
    "segment": "gameday",
    "schoolId": "varsity:80956",
    "team": "Notre Dame Preparatory High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      134
    ],
    "segment": "gameday",
    "schoolId": "varsity:60113",
    "team": "Our Lady Of Mercy High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      135
    ],
    "segment": "gameday",
    "schoolId": "varsity:95523",
    "team": "Ringgold High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      136
    ],
    "segment": "gameday",
    "schoolId": "varsity:116529",
    "team": "Southwest High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      137
    ],
    "segment": "gameday",
    "schoolId": "varsity:123656",
    "team": "Trinity Preparatory School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      138
    ],
    "segment": "gameday",
    "schoolId": "varsity:128828",
    "team": "Waukesha West High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "classification",
    "reviewNumbers": [
      139
    ],
    "segment": "gameday",
    "schoolId": "varsity:128903",
    "team": "Waverly High School",
    "classification": "DII",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      140
    ],
    "segment": "traditional",
    "team": "Bartram Trail High School",
    "priorId": "nationals:14479046:21:6",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bartram Trail High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:23:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bartram Trail High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bartram Trail High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      141
    ],
    "segment": "traditional",
    "team": "Broken Arrow High School",
    "priorId": "nationals:14479046:21:4",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Broken Arrow High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:23:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Broken Arrow High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Broken Arrow High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      142
    ],
    "segment": "traditional",
    "team": "East Meadow High School",
    "priorId": "nationals:14479046:21:17",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:17",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:23:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      143
    ],
    "segment": "traditional",
    "team": "Farmingdale High School",
    "priorId": "nationals:14479046:21:18",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:18",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Farmingdale High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:22:2",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Farmingdale High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:1",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Farmingdale High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      144
    ],
    "segment": "traditional",
    "team": "Mater Dei High School",
    "priorId": "nationals:14479046:21:11",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:11",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mater Dei High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Mater Dei High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      145
    ],
    "segment": "traditional",
    "team": "Northwest Rankin High School",
    "priorId": "nationals:14479046:21:22",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:22",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Northwest Rankin High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:22:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Northwest Rankin High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:25:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Northwest Rankin High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      146
    ],
    "segment": "traditional",
    "team": "Windermere High School",
    "priorId": "nationals:14479046:21:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:21:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Windermere High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:23:0",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Windermere High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Windermere High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      147
    ],
    "segment": "states",
    "team": "Central Dauphin East High School",
    "priorId": "piaa:3A Small Varsity:8",
    "priorSource": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
    "priorDivision": "3A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:3A Small Varsity:8",
        "source": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
        "team": "Central Dauphin East High School",
        "division": "3A Small Varsity"
      }
    ],
    "division": "3A Small Varsity",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      148
    ],
    "segment": "states",
    "team": "Easton Area High School",
    "priorId": "piaa:3A Small Varsity:13",
    "priorSource": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
    "priorDivision": "3A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:3A Small Varsity:13",
        "source": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
        "team": "Easton Area High School",
        "division": "3A Small Varsity"
      }
    ],
    "division": "3A Small Varsity",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      149
    ],
    "segment": "states",
    "team": "Greater Johnstown High School",
    "priorId": "piaa:3A Small Varsity:9",
    "priorSource": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
    "priorDivision": "3A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:3A Small Varsity:9",
        "source": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
        "team": "Greater Johnstown High School",
        "division": "3A Small Varsity"
      }
    ],
    "division": "3A Small Varsity",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      150
    ],
    "segment": "states",
    "team": "Pennsbury High School",
    "priorId": "piaa:3A Small Varsity:11",
    "priorSource": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
    "priorDivision": "3A Small Varsity",
    "priorRows": [
      {
        "id": "piaa:3A Small Varsity:11",
        "source": "https://www.piaa.org/assets/web/documents/3A%20SMALL%20FINALS.pdf#page=1",
        "team": "Pennsbury High School",
        "division": "3A Small Varsity"
      }
    ],
    "division": "3A Small Varsity",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      153
    ],
    "segment": "traditional",
    "team": "American Fork High School",
    "priorId": "nationals:14479046:23:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "American Fork High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:5",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "American Fork High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      154
    ],
    "segment": "traditional",
    "team": "Beachside High School",
    "priorId": "nationals:14479046:22:26",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:26",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Beachside High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:24:6",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Beachside High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      155
    ],
    "segment": "traditional",
    "team": "Bentonville West High School",
    "priorId": "nationals:14479046:22:13",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:22:13",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bentonville West High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:26:3",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Bentonville West High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      156
    ],
    "segment": "traditional",
    "team": "Brawley Union High School",
    "priorId": "nationals:14479046:24:15",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:15",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Brawley Union High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      157
    ],
    "segment": "traditional",
    "team": "Central Hardin High School",
    "priorId": "nationals:14479046:24:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Central Hardin High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      158
    ],
    "segment": "traditional",
    "team": "Churchill High School",
    "priorId": "nationals:14479046:25:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:25:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Churchill High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      159
    ],
    "segment": "traditional",
    "team": "Cleveland High School",
    "priorId": "nationals:14479046:27:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Cleveland High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Historical program match remains uncertain; current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      160
    ],
    "segment": "traditional",
    "team": "Davie County High School",
    "priorId": "nationals:14479046:27:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:27:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Davie County High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Historical program match remains uncertain; current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      161
    ],
    "segment": "traditional",
    "team": "Desert Vista High School",
    "priorId": "nationals:14479046:23:18",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:18",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Desert Vista High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Desert Vista High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      162
    ],
    "segment": "gameday",
    "team": "East Meadow High School",
    "priorId": "nationals:14479046:30:7",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1 Game Day",
    "priorRows": [
      {
        "id": "nationals:14479046:30:7",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:31:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1 Game Day"
      },
      {
        "id": "nationals:14479046:34:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Meadow High School",
        "division": "Small Varsity D1 Game Day"
      }
    ],
    "division": "Small Varsity D1 Game Day",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current Game Day category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      163
    ],
    "segment": "traditional",
    "team": "East Ridge High School",
    "priorId": "nationals:14479046:28:12",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:12",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "East Ridge High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      164
    ],
    "segment": "traditional",
    "team": "Easton Area High School",
    "priorId": "nationals:14479046:23:15",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:15",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Easton Area High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:27:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Easton Area High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      165
    ],
    "segment": "traditional",
    "team": "Folsom High School",
    "priorId": "nationals:14479046:25:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:25:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Folsom High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      166
    ],
    "segment": "traditional",
    "team": "Freeport High School",
    "priorId": "nationals:14479046:23:12",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:12",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Freeport High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:28:4",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Freeport High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      167
    ],
    "segment": "traditional",
    "team": "La Cueva High School",
    "priorId": "nationals:14479046:28:10",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:10",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "La Cueva High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      168
    ],
    "segment": "traditional",
    "team": "Nease High School",
    "priorId": "nationals:14479046:28:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:28:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Nease High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      169
    ],
    "segment": "traditional",
    "team": "Oceanside High School",
    "priorId": "nationals:14479046:26:15",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:26:15",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Oceanside High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      170
    ],
    "segment": "traditional",
    "team": "Parrish Community High School",
    "priorId": "nationals:14479046:24:16",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:24:16",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Parrish Community High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      171
    ],
    "segment": "traditional",
    "team": "Pendleton Heights High School",
    "priorId": "nationals:14479046:23:21",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:23:21",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Pendleton Heights High School",
        "division": "Small Varsity D1"
      },
      {
        "id": "nationals:14479046:29:9",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Pendleton Heights High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  },
  {
    "kind": "category-assumption",
    "reviewNumbers": [
      172
    ],
    "segment": "traditional",
    "team": "Pleasure Ridge Park High School",
    "priorId": "nationals:14479046:29:14",
    "priorSource": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
    "priorDivision": "Small Varsity D1",
    "priorRows": [
      {
        "id": "nationals:14479046:29:14",
        "source": "https://tv.varsity.com/events/14479046/results/?resultId=36965",
        "team": "Pleasure Ridge Park High School",
        "division": "Small Varsity D1"
      }
    ],
    "division": "Small Varsity D1",
    "provenance": "user-assumed",
    "reportedAt": "2026-12-06",
    "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
  }
].map(Object.freeze));
  Object.assign(overrides,{
  "classifications": [
    {
      "number": 8,
      "schoolId": "varsity:22496",
      "team": "Canyon High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 9,
      "schoolId": "varsity:22785",
      "team": "Cardinal Gibbons High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 10,
      "schoolId": "varsity:19362",
      "team": "Carmel High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 17,
      "schoolId": "varsity:21780",
      "team": "Crestview High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 18,
      "schoolId": "varsity:36229",
      "team": "Floyd Central High School",
      "segment": "gameday",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 19,
      "schoolId": "varsity:49723",
      "team": "Hamilton High School",
      "segment": "gameday",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 20,
      "schoolId": "varsity:36409",
      "team": "Foothill High School",
      "segment": "gameday",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 21,
      "schoolId": "varsity:31799",
      "team": "Forest Hills High School",
      "segment": "states",
      "classification": "2A",
      "provenance": "user-assumed",
      "note": "User requested assuming current PIAA 2A based on prior PIAA 2A Finals; not current official verification."
    },
    {
      "number": 22,
      "schoolId": "varsity:45195",
      "team": "Hampton High School",
      "segment": "states",
      "classification": "2A",
      "provenance": "user-assumed",
      "note": "User requested assuming current PIAA 2A based on prior PIAA 2A Finals; not current official verification."
    },
    {
      "number": 23,
      "schoolId": "varsity:57120",
      "team": "Hickory High School",
      "segment": "states",
      "classification": "2A",
      "provenance": "user-assumed",
      "note": "User requested assuming current PIAA 2A based on prior PIAA 2A Finals; not current official verification."
    },
    {
      "number": 24,
      "schoolId": "varsity:30797",
      "team": "El Dorado High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 25,
      "schoolId": "varsity:30931",
      "team": "Enterprise High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 26,
      "schoolId": "varsity:36229",
      "team": "Floyd Central High School",
      "segment": "traditional",
      "classification": "DI",
      "provenance": "user-reported",
      "note": "User states these schools are DI, referring to their 2026 Nationals DI entries; treat as user-reported, not official current enrollment verification."
    },
    {
      "number": 43,
      "schoolId": "varsity:98870",
      "segment": "states",
      "classification": "2A",
      "provenance": "user-reported",
      "note": "User explicitly reports current PIAA 2A; not official PIAA verification."
    }
  ],
  "aliases": [
    {
      "schoolIds": [
        "varsity:76648",
        "varsity:76649"
      ],
      "canonicalId": "varsity:76648",
      "provenance": "user-confirmed",
      "reportedAt": "2026-12-06",
      "reviewNumbers": [
        67,
        151
      ],
      "note": "User confirms both Varsity program IDs are the same school. Source program IDs and routine observations remain separate."
    }
  ],
  "policies": {
    "historicalUcaClass": {
      "year": 2026,
      "provenance": "user-assumed",
      "note": "Unknown current UCA DI/DII may use an unambiguous matched 2026 Nationals class for planning. Stronger current evidence and explicit decisions take precedence. Not registration or current official enrollment."
    },
    "missingRegionalCategory": {
      "year": 2026,
      "provenance": "user-assumed",
      "note": "Without current qualifying observations, retain an unambiguous 2026 historical category as a planning assumption only. No participation, registration, current official class or program identity is implied."
    }
  },
  "reviewLedger": [
    {
      "number": 1,
      "segment": "traditional",
      "programId": "varsity:54051",
      "provenance": "user-confirmed",
      "decision": "Same school as 2026 Small DI Finals; now Large Varsity",
      "note": "User confirms 2026 Nationals match to named Varsity program and observed departure from Small; current enrollment class not asserted."
    },
    {
      "number": 2,
      "segment": "traditional",
      "programId": "varsity:107154",
      "provenance": "user-confirmed",
      "decision": "Same school as 2026 Small DI Finals; now Medium Varsity",
      "note": "User confirms 2026 Nationals match to named Varsity program and observed departure from Small; current enrollment class not asserted."
    },
    {
      "number": 3,
      "segment": "traditional",
      "programId": "varsity:79368",
      "provenance": "user-confirmed",
      "decision": "Same school as 2026 Small DI Finals; now Large Varsity",
      "note": "User confirms 2026 Nationals match to named Varsity program and observed departure from Small; current enrollment class not asserted."
    },
    {
      "number": 4,
      "segment": "traditional",
      "programId": "varsity:30101",
      "provenance": "user-confirmed",
      "decision": "Same school as 2026 Small DI Finals; now Medium Varsity",
      "note": "User confirms 2026 Nationals match to named Varsity program and observed departure from Small; current enrollment class not asserted."
    },
    {
      "number": 5,
      "segment": "traditional",
      "programId": "varsity:49755",
      "provenance": "user-confirmed",
      "decision": "Same school as 2026 Small DI Finals; now Large Varsity",
      "note": "User confirms 2026 Nationals match to named Varsity program and observed departure from Small; current enrollment class not asserted."
    },
    {
      "number": 6,
      "segment": "traditional",
      "programId": "varsity:76812",
      "provenance": "user-confirmed",
      "decision": "Regional program and 2026 Medium DI Finals record are the same school; current Small DI per user",
      "note": "User confirms historical/current identity and current Small DI; user-reported, not source-certified."
    },
    {
      "number": 7,
      "segment": "traditional",
      "programId": "varsity:11802",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI record; current Small Division I",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 8,
      "segment": "traditional",
      "programId": "varsity:22496",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI record; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 9,
      "segment": "traditional",
      "programId": "varsity:22785",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI record; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 10,
      "segment": "traditional",
      "programId": "varsity:19362",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI record; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 11,
      "segment": "gameday",
      "programId": "varsity:20749",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Division I Game Day",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 12,
      "segment": "gameday",
      "programId": "varsity:38278",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI Game Day; current Small Division I Game Day",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 13,
      "segment": "states",
      "programId": "varsity:119054",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 PIAA 3A Small Finals; current regional Small Division II; current PIAA 3A per user",
      "note": "User confirms prior PIAA/current program match and current PIAA 3A as user-supplied; not official certification."
    },
    {
      "number": 14,
      "segment": "traditional",
      "programId": "varsity:29656",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI record; current Small Division I",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 15,
      "segment": "traditional",
      "programId": "varsity:38278",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small Division I",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 16,
      "segment": "traditional",
      "programId": "varsity:24544",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Super",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 17,
      "segment": "traditional",
      "programId": "varsity:21780",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 18,
      "segment": "gameday",
      "programId": "varsity:36229",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 19,
      "segment": "gameday",
      "programId": "varsity:49723",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 20,
      "segment": "gameday",
      "programId": "varsity:36409",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 21,
      "segment": "states",
      "programId": "varsity:31799",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 PIAA 2A Small Finals; current regional Small DII; current PIAA class unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 22,
      "segment": "states",
      "programId": "varsity:45195",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 PIAA 2A Small Finals; current regional Small DII; current PIAA class unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 23,
      "segment": "states",
      "programId": "varsity:57120",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 PIAA 2A Large Finals; current regional Small DII; current PIAA class unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown."
    },
    {
      "number": 24,
      "segment": "traditional",
      "programId": "varsity:30797",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 25,
      "segment": "traditional",
      "programId": "varsity:30931",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 26,
      "segment": "traditional",
      "programId": "varsity:36229",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 27,
      "segment": "traditional",
      "programId": "varsity:43247",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Small DI",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 28,
      "segment": "traditional",
      "programId": "varsity:49004",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Small DI",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 29,
      "segment": "traditional",
      "programId": "varsity:44822",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI; current Small, DI/DII unknown",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 30,
      "segment": "traditional",
      "programId": "varsity:53570",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI; current Small DI",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 31,
      "segment": "traditional",
      "programId": "varsity:53979",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Small DI",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 32,
      "segment": "gameday",
      "programId": "varsity:105376",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Medium Game Day",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 33,
      "segment": "gameday",
      "programId": "varsity:133431",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Large Game Day",
      "note": "User confirms previous championship/current program identity match; unknown current class remains unknown, estimates remain estimates."
    },
    {
      "number": 34,
      "segment": "traditional",
      "programId": "varsity:40253",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown; not Freedom Area",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 35,
      "segment": "traditional",
      "programId": "varsity:59693",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Large, historical DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 36,
      "segment": "traditional",
      "programId": "varsity:60682",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 37,
      "segment": "traditional",
      "programId": "varsity:73270",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI; current Large, historical DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 38,
      "segment": "traditional",
      "programId": "varsity:75230",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI; current Small DI",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 39,
      "segment": "gameday",
      "programId": "varsity:65002",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI reported in Traditional",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 40,
      "segment": "gameday",
      "programId": "varsity:75284",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI reported in Traditional",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 41,
      "segment": "gameday",
      "programId": "varsity:76649",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI Game Day; current Small Game Day, DI/DII unknown; distinguish from other Oak Grove programs",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 42,
      "segment": "gameday",
      "programId": "varsity:107154",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Large Game Day; DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 43,
      "segment": "states",
      "programId": "varsity:98870",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 PIAA 2A Small Finals; current regional Small DII; current PIAA 2A per user",
      "note": "User confirms the match and explicitly reports current PIAA 2A; user-provided, not official verification."
    },
    {
      "number": 44,
      "segment": "traditional",
      "programId": "varsity:12630",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 45,
      "segment": "traditional",
      "programId": "varsity:26446",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 46,
      "segment": "traditional",
      "programId": "varsity:23256",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI Intermediate; current Small Traditional, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 47,
      "segment": "traditional",
      "programId": "varsity:25348",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Medium, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 48,
      "segment": "traditional",
      "programId": "varsity:29519",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 49,
      "segment": "traditional",
      "programId": "varsity:58107",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Medium, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 50,
      "segment": "gameday",
      "programId": "varsity:12651",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Super Game Day, DI/DII unknown; distinct from Baker County",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 51,
      "segment": "gameday",
      "programId": "varsity:21780",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Large Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 52,
      "segment": "gameday",
      "programId": "varsity:17480",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 53,
      "segment": "gameday",
      "programId": "varsity:43247",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI reported in Traditional",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown."
    },
    {
      "number": 54,
      "segment": "traditional",
      "programId": "varsity:49717",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small Intermediate, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 55,
      "segment": "traditional",
      "programId": "varsity:45662",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 56,
      "segment": "traditional",
      "programId": "varsity:58224",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small Coed DI; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 57,
      "segment": "traditional",
      "programId": "varsity:55181",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 58,
      "segment": "traditional",
      "programId": "varsity:73969",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 59,
      "segment": "traditional",
      "programId": "varsity:79382",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Varsity Coed Intermediate, DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 60,
      "segment": "traditional",
      "programId": "varsity:75284",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small DI",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 61,
      "segment": "traditional",
      "programId": "varsity:83176",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Medium, DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 62,
      "segment": "traditional",
      "programId": "varsity:87267",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 63,
      "segment": "gameday",
      "programId": "varsity:101965",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI reported in regional",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 64,
      "segment": "traditional",
      "programId": "varsity:71923",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small Coed DII; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 65,
      "segment": "traditional",
      "programId": "varsity:61792",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 66,
      "segment": "traditional",
      "programId": "varsity:61881",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Varsity Intermediate, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 67,
      "segment": "traditional",
      "programId": "varsity:76648",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown; distinguish program 76649",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 68,
      "segment": "traditional",
      "programId": "varsity:76724",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small Intermediate DI",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 69,
      "segment": "traditional",
      "programId": "varsity:87828",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Large, DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 70,
      "segment": "traditional",
      "programId": "varsity:88190",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 71,
      "segment": "traditional",
      "programId": "varsity:77885",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Medium, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 72,
      "segment": "traditional",
      "programId": "varsity:88800",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small DI",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 73,
      "segment": "traditional",
      "programId": "varsity:89413",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Large, DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 74,
      "segment": "traditional",
      "programId": "varsity:94917",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI Traditional; current Medium, DI estimate",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 75,
      "segment": "traditional",
      "programId": "varsity:101965",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small DI",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 76,
      "segment": "gameday",
      "programId": "varsity:19684",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 77,
      "segment": "gameday",
      "programId": "varsity:57395",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 78,
      "segment": "gameday",
      "programId": "varsity:58224",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small Coed DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 79,
      "segment": "gameday",
      "programId": "varsity:55181",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 80,
      "segment": "gameday",
      "programId": "varsity:56172",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Varsity Non Building DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 81,
      "segment": "gameday",
      "programId": "varsity:60942",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 82,
      "segment": "gameday",
      "programId": "varsity:61881",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DI Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 83,
      "segment": "gameday",
      "programId": "varsity:73969",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 84,
      "segment": "traditional",
      "programId": "varsity:96232",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 85,
      "segment": "traditional",
      "programId": "varsity:110035",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small; DI historical enrollment estimate; Springfield Delaware County PA",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 86,
      "segment": "traditional",
      "programId": "varsity:108761",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small Coed DI; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 87,
      "segment": "traditional",
      "programId": "varsity:128828",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 88,
      "segment": "traditional",
      "programId": "varsity:125969",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 89,
      "segment": "traditional",
      "programId": "varsity:129937",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Traditional; current Small DI",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 90,
      "segment": "gameday",
      "programId": "varsity:94728",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Medium DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 91,
      "segment": "gameday",
      "programId": "varsity:109876",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 92,
      "segment": "gameday",
      "programId": "varsity:113873",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DII Game Day; current Small Game Day, DI/DII unknown",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 93,
      "segment": "gameday",
      "programId": "varsity:118019",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large Coed DI Game Day; current Small DI non-coed Game Day",
      "note": "User confirms the proposed championship/current program match; unknown current classes remain unknown, and estimates remain estimates."
    },
    {
      "number": 94,
      "segment": "gameday",
      "programId": "varsity:26753",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Varsity Spirit Program Game Day, squad size unknown; DI reported in Traditional",
      "note": "User confirms the school identity match only; unspecified or multiple current Game Day categories remain unresolved, as do unknown classes."
    },
    {
      "number": 95,
      "segment": "gameday",
      "programId": "varsity:45662",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Large DI Game Day; current Small Game Day and Varsity Spirit Program Game Day, multiple categories; DI/DII unknown",
      "note": "User confirms the school identity match only; unspecified or multiple current Game Day categories remain unresolved, as do unknown classes."
    },
    {
      "number": 96,
      "segment": "gameday",
      "programId": "varsity:111360",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Varsity Non Building DI Game Day; current Small Game Day, DI reported in Traditional",
      "note": "User confirms the proposed championship/current program match; regional Traditional DI evidence is not an official Game Day registration."
    },
    {
      "number": 97,
      "segment": "gameday",
      "programId": "varsity:129937",
      "provenance": "user-confirmed",
      "decision": "Same as 2026 Nationals Small DI Game Day; current Small Game Day, DI reported in Traditional",
      "note": "User confirms the proposed championship/current program match; regional Traditional DI evidence is not an official Game Day registration."
    },
    {
      "number": 98,
      "segment": "traditional",
      "programId": "varsity:126235",
      "provenance": "user-confirmed",
      "decision": "Proposed match: 2026 Nationals Westosha Central Small DII semi-finals, current Small Wisconsin regional; exclude unrelated Central LA/MO candidates",
      "note": "User confirms Westosha Central 2026 Nationals DII semi-finals match; Central LA and MO records are not included. Current DI/DII remains unknown."
    },
    {
      "number": 99,
      "segment": "traditional",
      "programId": "varsity:39955",
      "provenance": "user-confirmed",
      "decision": "Franklin WI 2026 Nationals Small DI semi-finals (nationals:14479046:22:16) matches program varsity:39955; current Small at Wisconsin regional",
      "note": "User explicitly selected WI rather than TN; current DI/DII remains unknown."
    },
    {
      "number": 100,
      "segment": "traditional",
      "programId": "varsity:39962",
      "provenance": "user-confirmed",
      "decision": "Franklin TN 2026 Nationals Small DI semi-finals (nationals:14479046:23:16) matches program varsity:39962; current Medium at Bluegrass regional",
      "note": "User explicitly selected TN rather than WI; current DI/DII remains unknown."
    },
    {
      "number": 101,
      "segment": "traditional",
      "programId": "varsity:16314",
      "provenance": "user-confirmed",
      "decision": "Chiles 2026 Nationals Varsity Coed DI Intermediate finals (nationals:14479046:13:0) matches program varsity:16314; current Varsity Coed Intermediate at Lakeland",
      "note": "User explicitly selected Coed Intermediate DI, not Small DI; current DI/DII remains unknown."
    },
    {
      "number": 102,
      "segment": "traditional",
      "programId": "varsity:16315",
      "provenance": "user-confirmed",
      "decision": "Chiles 2026 Nationals Small DI semi-finals (nationals:14479046:22:20) matches program varsity:16315; current Medium at Lakeland",
      "note": "User explicitly selected Small DI, not Coed Intermediate DI; current DI/DII remains unknown."
    },
    {
      "number": 103,
      "segment": "traditional",
      "programId": "varsity:19887",
      "provenance": "user-confirmed",
      "decision": "Central LA 2026 Nationals Medium DI Finals (nationals:14479046:9:11) matches varsity:19887; current Medium at Magic City",
      "note": "User explicitly selected LA, not MO; current DI/DII unknown."
    },
    {
      "number": 104,
      "segment": "traditional",
      "programId": "varsity:26753",
      "provenance": "user-confirmed",
      "decision": "Chaparral AZ 2026 Nationals Small DI semi-finals (nationals:14479046:22:18) matches varsity:26753; current Medium at Mile High",
      "note": "User explicitly selected AZ Small DI, not Medium DI; multiple current category evidence remains review."
    },
    {
      "number": 105,
      "segment": "traditional",
      "programId": "varsity:56912",
      "provenance": "user-confirmed",
      "decision": "Hernando 2026 Nationals Small DI semi-finals (nationals:14479046:22:14) matches varsity:56912; current Medium at Mississippi",
      "note": "User explicitly selected Small DI, not Small Coed DII; current DI/DII unknown."
    },
    {
      "number": 106,
      "segment": "traditional",
      "programId": "varsity:67756",
      "provenance": "user-confirmed",
      "decision": "Lafayette MO 2026 Nationals Large DI semi-finals (nationals:14479046:2:20) matches varsity:67756; current Large at Missouri",
      "note": "User explicitly selected MO, not KY; current DI/DII unknown."
    },
    {
      "number": 107,
      "segment": "traditional",
      "programId": "varsity:67757",
      "provenance": "user-confirmed",
      "decision": "Lafayette KY 2026 Nationals Small DI prelims (nationals:14479046:26:13) matches varsity:67757; current Medium at Bluegrass",
      "note": "User explicitly selected KY, not MO; current DI/DII unknown."
    },
    {
      "number": 108,
      "segment": "traditional",
      "programId": "varsity:65002",
      "provenance": "user-confirmed",
      "decision": "Legacy Colorado 2026 Nationals Small DI semi-finals (nationals:14479046:22:24) matches varsity:65002; current Small DI at Mile High",
      "note": "User explicitly selected Colorado Small DI, not Large DI Intermediate."
    },
    {
      "number": 109,
      "segment": "gameday",
      "programId": "varsity:13902",
      "provenance": "user-confirmed",
      "decision": "Bowie TX 2026 Nationals Medium DI Game Day finals (nationals:14479046:16:10) matches varsity:13902; current Medium Game Day at Southwest",
      "note": "User explicitly selected TX, not MD; current DI/DII remains unknown."
    },
    {
      "number": 110,
      "segment": "traditional",
      "programId": "varsity:6079",
      "provenance": "user-assumed",
      "decision": "Current Small at Wisconsin regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 111,
      "segment": "traditional",
      "programId": "varsity:14105",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 112,
      "segment": "traditional",
      "programId": "varsity:10484",
      "provenance": "user-assumed",
      "decision": "Current Small at Mississippi regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 113,
      "segment": "traditional",
      "programId": "varsity:7172",
      "provenance": "user-assumed",
      "decision": "Current Small at Tennessee Extreme regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 114,
      "segment": "traditional",
      "programId": "varsity:69217",
      "provenance": "user-assumed",
      "decision": "Current Small at Hoosier regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 115,
      "segment": "traditional",
      "programId": "varsity:74130",
      "provenance": "user-assumed",
      "decision": "Current Small at York regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 116,
      "segment": "traditional",
      "programId": "varsity:63177",
      "provenance": "user-assumed",
      "decision": "Current Small at Piedmont regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 117,
      "segment": "traditional",
      "programId": "varsity:82785",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 118,
      "segment": "traditional",
      "programId": "varsity:86282",
      "provenance": "user-assumed",
      "decision": "Current Small at Wisconsin regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 119,
      "segment": "traditional",
      "programId": "varsity:83086",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland regional; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 120,
      "segment": "traditional",
      "programId": "varsity:106134",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 121,
      "segment": "traditional",
      "programId": "varsity:107037",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 122,
      "segment": "traditional",
      "programId": "varsity:125206",
      "provenance": "user-assumed",
      "decision": "Current Small at Triangle; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 123,
      "segment": "traditional",
      "programId": "varsity:122834",
      "provenance": "user-assumed",
      "decision": "Current Small at Lakeland; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 124,
      "segment": "gameday",
      "programId": "varsity:57",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Desert Southwest; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 125,
      "segment": "gameday",
      "programId": "varsity:842",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Wisconsin; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 126,
      "segment": "gameday",
      "programId": "varsity:11888",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Northeast; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 127,
      "segment": "gameday",
      "programId": "varsity:3023",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Wisconsin; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 128,
      "segment": "gameday",
      "programId": "varsity:3595",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Lakeland; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 129,
      "segment": "gameday",
      "programId": "varsity:30063",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at North Texas; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals record found; absence does not prove nonparticipation."
    },
    {
      "number": 130,
      "segment": "gameday",
      "programId": "varsity:72477",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Southwest; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 131,
      "segment": "gameday",
      "programId": "varsity:75596",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Mobile; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 132,
      "segment": "gameday",
      "programId": "varsity:80929",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Baton Rouge; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 133,
      "segment": "gameday",
      "programId": "varsity:80956",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Desert Southwest; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 134,
      "segment": "gameday",
      "programId": "varsity:60113",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at New York Game Day; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 135,
      "segment": "gameday",
      "programId": "varsity:95523",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Allegheny; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 136,
      "segment": "gameday",
      "programId": "varsity:116529",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Southwest; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 137,
      "segment": "gameday",
      "programId": "varsity:123656",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Lakeland; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 138,
      "segment": "gameday",
      "programId": "varsity:128828",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at Wisconsin; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 139,
      "segment": "gameday",
      "programId": "varsity:128903",
      "provenance": "user-assumed",
      "decision": "Current Small Game Day at New York Game Day; DI/DII unknown; current DII assumed by user, not verified",
      "note": "User requested assuming current DII for this batch; not verified or confirmed. No matching 2026 Nationals Game Day record found; absence does not prove nonparticipation."
    },
    {
      "number": 140,
      "segment": "traditional",
      "programId": "prior:bartramtrail",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 6; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 141,
      "segment": "traditional",
      "programId": "prior:brokenarrow",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 5; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 142,
      "segment": "traditional",
      "programId": "prior:eastmeadow",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 17; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 143,
      "segment": "traditional",
      "programId": "prior:farmingdale",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 19; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 144,
      "segment": "traditional",
      "programId": "prior:materdei",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 11; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 145,
      "segment": "traditional",
      "programId": "prior:northwestrankin",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 23; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 146,
      "segment": "traditional",
      "programId": "prior:windermere",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Finals rank 8; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 147,
      "segment": "states",
      "programId": "prior:centraldauphineast",
      "provenance": "user-assumed",
      "decision": "2026 PIAA 3A Small Finals rank 8; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 148,
      "segment": "states",
      "programId": "prior:eastonarea",
      "provenance": "user-assumed",
      "decision": "2026 PIAA 3A Small Finals rank 13; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 149,
      "segment": "states",
      "programId": "prior:greaterjohnstown",
      "provenance": "user-assumed",
      "decision": "2026 PIAA 3A Small Finals rank 9; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 150,
      "segment": "states",
      "programId": "prior:pennsbury",
      "provenance": "user-assumed",
      "decision": "2026 PIAA 3A Small Finals rank 11; no current regional observation",
      "note": "User says 2026 Finals designation looks correct and requests assuming the same current category. No current regional observation; the assumption is not verified and does not establish current participation or registration."
    },
    {
      "number": 151,
      "segment": "traditional",
      "programId": "varsity:76649",
      "provenance": "user-confirmed",
      "decision": "Oak Grove 2026 Nationals Small DI Finals 2nd (nationals:14479046:21:1) matches the same school represented by programs varsity:76648 and varsity:76649",
      "note": "User explicitly says both program IDs are the same school. Preserve separate routine observations and do not treat Game Day result as a Traditional observation."
    },
    {
      "number": 152,
      "segment": "gameday",
      "programId": "varsity:26753",
      "provenance": "user-confirmed",
      "decision": "Chaparral AZ 2026 Nationals Small DI Game Day Finals 7th (nationals:14479046:30:6) matches varsity:26753",
      "note": "User confirms the AZ Finals record matches program 26753. Current Game Day size is not stated; retain category uncertainty and separate semi-finals history."
    },
    {
      "number": 153,
      "segment": "traditional",
      "programId": "prior:americanfork",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 154,
      "segment": "traditional",
      "programId": "prior:beachside",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 155,
      "segment": "traditional",
      "programId": "prior:bentonvillewest",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 156,
      "segment": "traditional",
      "programId": "prior:brawleyunion",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 157,
      "segment": "traditional",
      "programId": "prior:centralhardin",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 158,
      "segment": "traditional",
      "programId": "prior:churchill",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 159,
      "segment": "traditional",
      "programId": "varsity:16418",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Historical program match remains uncertain; current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 160,
      "segment": "traditional",
      "programId": "varsity:17832",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Historical program match remains uncertain; current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 161,
      "segment": "traditional",
      "programId": "prior:desertvista",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 162,
      "segment": "gameday",
      "programId": "prior:eastmeadow",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI Game Day Finals 8th; no current regional observation",
      "note": "Current Game Day category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 163,
      "segment": "traditional",
      "programId": "prior:eastridge",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 164,
      "segment": "traditional",
      "programId": "prior:eastonarea",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 165,
      "segment": "traditional",
      "programId": "prior:folsom",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 166,
      "segment": "traditional",
      "programId": "prior:freeport",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 167,
      "segment": "traditional",
      "programId": "prior:lacueva",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 168,
      "segment": "traditional",
      "programId": "prior:nease",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 169,
      "segment": "traditional",
      "programId": "prior:oceanside",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 170,
      "segment": "traditional",
      "programId": "prior:parrishcommunity",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 171,
      "segment": "traditional",
      "programId": "prior:pendletonheights",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI semi-finals; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    },
    {
      "number": 172,
      "segment": "traditional",
      "programId": "prior:pleasureridgepark",
      "provenance": "user-assumed",
      "decision": "2026 Nationals Small DI prelims; no current regional observation",
      "note": "Current category and participation unknown. User requests assuming the historical category still applies; this is unverified and does not establish current participation or registration."
    }
  ]
});
  Object.freeze(overrides);
  if(typeof module!=='undefined')module.exports=overrides;else root.CheerOutlookOverrides=overrides;
})(globalThis);
