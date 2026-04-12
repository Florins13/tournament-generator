package com.tournament.user.payload;

import com.tournament.game.GameType;
import com.tournament.match.MatchStatus;

public record MatchSummaryResponse(
        Long id,
        GameType gameType,
        MatchStatus matchStatus,
        long scheduledDate,
        Integer scoreTeamOne,
        Integer scoreTeamTwo
) {}
