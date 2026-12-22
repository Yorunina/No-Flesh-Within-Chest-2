// priority: 501
function EternalAltarGatewayFailure(machine, player, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem) {
    if (!auxiliaryItem || auxiliaryItem.isEmpty()) return []
    return [new GatewayFunctionFailure(eternalAltarUpdate(machine, null, chaosIndicator, typeIndicator, auxiliaryItem))]
}

function EternalAltarGatewayArtificialTicketFailure(machine, player, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem) {
    return EternalAltarGatewayFailure(machine, player, levelIndicator, chaosIndicator, typeIndicator, extractantItem, auxiliaryItem)
}
