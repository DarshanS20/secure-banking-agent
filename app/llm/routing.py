"""Build the configured routing models."""

from app.agent.model_routing import RoutingModels
from app.llm.factory import ChatModelConfig, create_chat_model


def build_routing_models(settings, callback=None):
    api_key = settings.openai_api_key.get_secret_value()

    def make(model, output):
        return create_chat_model(
            ChatModelConfig(
                provider="openai",
                model=model,
                api_key=api_key,
                base_url=settings.openai_base_url,
                temperature=0,
                seed=0,
                max_output_tokens=output,
                callbacks=[callback] if callback else None,
            )
        )

    return RoutingModels(
        cheap=make(settings.routing_cheap_model, settings.generation_max_output_tokens),
        planner=make(settings.routing_pro_model, settings.generation_max_output_tokens),
        classifier=make(settings.routing_classifier_model, 2048),
    )
