import pytest
from unittest.mock import AsyncMock, MagicMock, patch

from app.database import mongodb


@pytest.mark.asyncio
async def test_production_mongodb_failure_aborts_startup():
    with patch.object(mongodb.settings, "ENVIRONMENT", "production"), \
         patch.object(mongodb, "AsyncIOMotorClient") as mock_client_class:

        mock_client = MagicMock()
        mock_client.admin.command = AsyncMock(
            side_effect=Exception("Connection failed")
        )
        mock_client_class.return_value = mock_client

        with pytest.raises(RuntimeError, match="Could not connect to production MongoDB"):
            await mongodb.connect_to_mongo()

        mock_client.close.assert_called_once()


@pytest.mark.asyncio
async def test_development_mongodb_failure_uses_mock_database():
    with patch.object(mongodb.settings, "ENVIRONMENT", "development"), \
         patch.object(mongodb, "AsyncIOMotorClient") as mock_client_class, \
         patch.object(mongodb, "init_db_indexes", new_callable=AsyncMock):

        mock_client = MagicMock()
        mock_client.admin.command = AsyncMock(
            side_effect=Exception("Connection failed")
        )
        mock_client_class.return_value = mock_client

        await mongodb.connect_to_mongo()

        assert mongodb.db_manager.is_mock is True
        assert mongodb.db_manager.db is not None
        mock_client.close.assert_called_once()

        mongodb.db_manager.client.close()
        mongodb.db_manager.client = None
        mongodb.db_manager.db = None
        mongodb.db_manager.is_mock = False
