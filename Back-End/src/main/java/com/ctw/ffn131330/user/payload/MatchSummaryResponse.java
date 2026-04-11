package com.ctw.ffn131330.user.payload;

import com.ctw.ffn131330.game.GameType;
import com.ctw.ffn131330.match.MatchStatus;

public record MatchSummaryResponse(
        Long id,
        GameType gameType,
        MatchStatus matchStatus,
        long scheduledDate,
        Integer scoreTeamOne,
        Integer scoreTeamTwo
) {}
